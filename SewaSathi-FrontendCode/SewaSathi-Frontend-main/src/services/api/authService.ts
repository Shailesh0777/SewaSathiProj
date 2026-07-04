import { apiClient } from '../../config/apiClient';

export interface LoginRequest  { email: string; password: string; }
export interface RegisterRequest {
  name: string; email: string; phone: string; address?: string; password: string;
}

export interface AuthResponse {
  token: string; id: string | number; username: string;
  fullName: string; email: string; phone: string; address: string;
  role: string; status: string; message?: string;
}

class AuthService {
  login(creds: LoginRequest) {
    return apiClient.post<AuthResponse>('/auth/login', {
      email: creds.email, password: creds.password,
    });
  }

  register(data: RegisterRequest) {
    return apiClient.post<AuthResponse>('/auth/register', {
      username: data.email.split('@')[0],
      fullName: data.name,
      email:    data.email,
      phone:    data.phone,
      address:  data.address ?? '',
      password: data.password,
    });
  }

  updateProfile(data: Partial<{ fullName: string; phone: string; address: string }>) {
    return apiClient.put<AuthResponse>('/users/profile', data);
  }

  logout() {
    apiClient.clearAuthToken();
    localStorage.removeItem('user');
  }
}

export const authService = new AuthService();