import { createContext, useState, useCallback, type ReactNode } from 'react';
import { userService } from '../services/api/userService';

export interface User {
  id: string; name: string; email: string; phone: string;
  userType: 'customer' | 'provider' | 'admin';
  joinDate?: string; status?: 'active' | 'inactive';
  services?: string[]; address?: string; profileImage?: string;
  panCardImage?: string; citizenshipImage1?: string; citizenshipImage2?: string;
}

export interface UsersContextType {
  users: User[];
  addUser: (u: Omit<User, 'id' | 'joinDate' | 'status'>) => void;
  removeUser: (id: string) => void;
  deleteUserFromBackend: (id: string) => Promise<void>;
  getUserById: (id: string) => User | undefined;
  getProviders: () => User[];
  getCustomers: () => User[];
  fetchUsersFromBackend: () => Promise<void>;
  loading: boolean;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined);
export { UsersContext };

export const UsersProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users,   setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsersFromBackend = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers();
      if (res.success && Array.isArray(res.data)) {
        const mapped: User[] = (res.data as unknown as Record<string, unknown>[]).map(u => {
          let userType: 'customer' | 'provider' | 'admin' = 'customer';
          if (u.role === 'ROLE_PROVIDER') userType = 'provider';
          else if (u.role === 'ROLE_ADMIN') userType = 'admin';
          return {
            id:               String(u.id ?? ''),
            name:             String(u.fullName ?? u.username ?? ''),
            email:            String(u.email ?? ''),
            phone:            String(u.phone ?? '-'),
            userType,
            joinDate:         new Date().toISOString().split('T')[0],
            status:           String(u.status ?? '').toUpperCase() === 'ACTIVE' ? 'active' : 'inactive',
            address:          String(u.address ?? ''),
            services:         [],
            profileImage:     String(u.profileImage ?? ''),
            panCardImage:     String(u.panCardImage ?? ''),
            citizenshipImage1:String(u.citizenshipImage1 ?? ''),
            citizenshipImage2:String(u.citizenshipImage2 ?? ''),
          };
        });
        setUsers(mapped);
      }
    } catch (e) { console.error('fetchUsers error:', e); }
    finally { setLoading(false); }
  }, []);

  const addUser = useCallback((data: Omit<User, 'id' | 'joinDate' | 'status'>) => {
    setUsers(prev => [...prev, {
      ...data, id: Date.now().toString(),
      joinDate: new Date().toISOString().split('T')[0], status: 'active',
    }]);
  }, []);

  const removeUser = useCallback((id: string) => setUsers(prev => prev.filter(u => u.id !== id)), []);

  const deleteUserFromBackend = useCallback(async (id: string) => {
    const res = await userService.deleteUser(id);
    if (!res.success) throw new Error(res.error ?? 'Delete failed');
    removeUser(id);
  }, [removeUser]);

  const getUserById  = useCallback((id: string) => users.find(u => u.id === id), [users]);
  const getProviders = useCallback(() => users.filter(u => u.userType === 'provider'), [users]);
  const getCustomers = useCallback(() => users.filter(u => u.userType === 'customer'), [users]);

  return (
    <UsersContext.Provider value={{
      users, addUser, removeUser, deleteUserFromBackend,
      getUserById, getProviders, getCustomers, fetchUsersFromBackend, loading,
    }}>
      {children}
    </UsersContext.Provider>
  );
};
