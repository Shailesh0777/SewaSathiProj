import { apiClient } from '../../config/apiClient';

export interface BackendService {
  id: number; name: string; description: string;
  price: number; category: string; imageUrl: string;
  rating: number; reviewCount: number; active: boolean;
}

const serviceApi = {
  getAllServices:  ()                        => apiClient.get<BackendService[]>('/services'),
  getServiceById: (id: number)              => apiClient.get<BackendService>(`/services/${id}`),
  getByCategory:  (cat: string)             => apiClient.get<BackendService[]>(`/services/category/${cat}`),
  createService:  (data: Partial<BackendService>) => apiClient.post<BackendService>('/services', data),
  updateService:  (id: number, data: Partial<BackendService>) => apiClient.put<BackendService>(`/services/${id}`, data),
  deleteService:  (id: number)              => apiClient.delete(`/services/${id}`),
};

export default serviceApi;