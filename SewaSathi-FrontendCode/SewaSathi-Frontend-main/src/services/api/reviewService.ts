import { apiClient } from '../../config/apiClient';

export interface ReviewPayload {
  serviceId: number;
  bookingId?: number;
  technicianId?: number;
  rating: number;
  comment: string;
}

export interface BackendReview {
  id: number;
  rating: number;
  comment: string;
  userId: number;
  userName: string;
  serviceId: number;
  serviceName: string;
  technicianId?: number;
  technicianName?: string;
  bookingId?: number;
}

const reviewService = {
  addReview:       (data: ReviewPayload)   => apiClient.post<BackendReview>('/reviews', data),
  getMyReviews:    ()                      => apiClient.get<BackendReview[]>('/reviews/my'),
  getByService:    (id: number)            => apiClient.get<BackendReview[]>(`/reviews/service/${id}`),
  updateReview:    (id: number, data: Partial<ReviewPayload>) => apiClient.put<BackendReview>(`/reviews/${id}`, data),
  deleteReview:    (id: number)            => apiClient.delete(`/reviews/${id}`),
};

export default reviewService;