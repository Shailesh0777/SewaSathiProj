import React, { createContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { authService, type LoginRequest, type RegisterRequest } from '../services/api/authService';

export type UserType = 'customer' | 'provider' | 'admin';

export interface User {
  id: string;
  name: string;
  fullName: string;       // always equal to name; kept for legacy components
  email: string;
  phone: string;
  address: string;
  role: string;           // "ROLE_USER" | "ROLE_PROVIDER" | "ROLE_ADMIN"
  userType: UserType;
  profileImage?: string;
}

export interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<{ requiresVerification: boolean }>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  updateUserRole: (role: string) => void;
  refreshUser: () => Promise<void>;
  loginAsProvider: (data: Omit<User, 'id'>) => void;
  clearError: () => void;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function toUserType(role: string): UserType {
  if (role === 'ROLE_ADMIN')    return 'admin';
  if (role === 'ROLE_PROVIDER') return 'provider';
  return 'customer';
}

function buildUser(raw: Record<string, unknown>): User {
  const role        = String(raw.role ?? 'ROLE_USER');
  const displayName = String(raw.fullName ?? raw.name ?? '');
  return {
    id:       String(raw.id ?? ''),
    name:     displayName,
    fullName: displayName,
    email:    String(raw.email ?? ''),
    phone:    String(raw.phone ?? ''),
    address:  String(raw.address ?? ''),
    role,
    userType: toUserType(role),
  };
}

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    const u = JSON.parse(raw) as User;
    if (!u.fullName) u.fullName = u.name;   // back-fill old sessions
    return u;
  } catch { return null; }
}

function saveUser(u: User) { localStorage.setItem('user', JSON.stringify(u)); }

// ─── context ──────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user,    setUser]    = useState<User | null>(loadUser);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    if (user) saveUser(user); else localStorage.removeItem('user');
  }, [user]);

  // ── login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string) => {
    setLoading(true); setError(null);
    try {
      const res = await authService.login({ email, password } as LoginRequest);
      if (!res.success || !res.data) {
        let msg = res.error ?? 'Login failed.';
        if (msg.includes('EMAIL_NOT_FOUND'))  msg = 'No account found with that email.';
        if (msg.includes('INVALID_PASSWORD')) msg = 'Incorrect password.';
        if (msg.includes('verify') || msg.includes('PENDING'))
          msg = 'Please verify your email before logging in.';
        setError(msg); throw new Error(msg);
      }
      const u = buildUser(res.data as unknown as Record<string, unknown>);
      // store token
      const raw = res.data as unknown as Record<string, unknown>;
      if (raw.token) apiClient_setToken(String(raw.token));
      setUser(u);
    } finally { setLoading(false); }
  }, []);

  // ── register ──────────────────────────────────────────────────────────────
  const register = useCallback(async (data: RegisterRequest) => {
    setLoading(true); setError(null);
    try {
      const res = await authService.register(data);
      if (!res.success) {
        const msg = res.error ?? 'Registration failed.';
        setError(msg); throw new Error(msg);
      }
      return { requiresVerification: true };
    } finally { setLoading(false); }
  }, []);

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => { authService.logout(); setUser(null); setError(null); }, []);

  // ── updateUser ────────────────────────────────────────────────────────────
  const updateUser = useCallback((data: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...data };
      if (data.name && !data.fullName) next.fullName = data.name;
      if (data.fullName && !data.name) next.name = data.fullName;
      return next;
    });
  }, []);

  // ── updateUserRole ────────────────────────────────────────────────────────
  const updateUserRole = useCallback((role: string) => {
    setUser(prev => prev ? { ...prev, role, userType: toUserType(role) } : prev);
  }, []);

  // ── refreshUser (reads localStorage — no network call) ───────────────────
  const refreshUser = useCallback(async () => {
    const stored = loadUser();
    if (stored) setUser(stored);
  }, []);

  // ── loginAsProvider ───────────────────────────────────────────────────────
  const loginAsProvider = useCallback((data: Omit<User, 'id'>) => {
    const u: User = { id: Date.now().toString(), ...data };
    setUser(u); saveUser(u);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider value={{
      user, isLoggedIn: !!user, loading, error,
      login, register, logout, updateUser, updateUserRole,
      refreshUser, loginAsProvider, clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// tiny helper so login() can set token without importing apiClient (avoids circular)
function apiClient_setToken(t: string) { localStorage.setItem('authToken', t); }
