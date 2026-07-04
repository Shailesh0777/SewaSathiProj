/**
 * Services API Service
 * Handles service-related API calls
 */

import { apiClient } from '../../config/apiClient';

export interface Service {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  providerId: string;
  provider?: {
    id: string;
    name: string;
    rating: number;
  };
  image?: string;
}

export interface ServiceFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'rating' | 'price' | 'newest';
  page?: number;
  limit?: number;
}

class ServicesService {
  /**
   * Get all services
   */
  async getAllServices(filters?: ServiceFilter) {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.minPrice) params.append('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const query = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get<Service[]>(`/services${query}`);
  }

  /**
   * Get service by ID
   */
  async getServiceById(id: number) {
    return apiClient.get<Service>(`/services/${id}`);
  }

  /**
   * Get services by category
   */
  async getServicesByCategory(category: string) {
    return apiClient.get<Service[]>(`/services/category/${category}`);
  }

  /**
   * Get featured services
   */
  async getFeaturedServices() {
    return apiClient.get<Service[]>('/services/featured');
  }

  /**
   * Create service (provider only)
   */
  async createService(data: Omit<Service, 'id'>) {
    return apiClient.post('/services', data);
  }

  /**
   * Update service (provider only)
   */
  async updateService(id: number, data: Partial<Service>) {
    return apiClient.put(`/services/${id}`, data);
  }

  /**
   * Delete service (provider only)
   */
  async deleteService(id: number) {
    return apiClient.delete(`/services/${id}`);
  }

  /**
   * Get provider services
   */
  async getProviderServices(providerId: string) {
    return apiClient.get<Service[]>(`/services/provider/${providerId}`);
  }

  /**
   * Search services
   */
  async searchServices(query: string) {
    return apiClient.get<Service[]>(`/services/search?q=${encodeURIComponent(query)}`);
  }
}

export const servicesService = new ServicesService();
