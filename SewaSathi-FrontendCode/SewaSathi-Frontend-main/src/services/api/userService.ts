import { apiClient } from '../../config/apiClient';

export interface BackendUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  role: string;
  status: string;
}

const userService = {
  getAllUsers:    ()           => apiClient.get<BackendUser[]>('/users/admin/all'),
  getUserById:   (id: number) => apiClient.get<BackendUser>(`/users/${id}`),
  getMe:         ()           => apiClient.get<BackendUser>('/users/me'),
  deleteUser:    (id: string) => apiClient.delete(`/users/${id}`),
  updateProfile: (data: Partial<{ fullName: string; phone: string; address: string }>) =>
    apiClient.put<BackendUser>('/users/profile', data),
};

export { userService };