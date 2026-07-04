import { apiClient } from '../../config/apiClient';

export interface BookingPayload {
  serviceId: number;
  bookingDate?: string;
  bookingTime?: string;
  address?: string;
  notes?: string;
}

export interface BackendBooking {
  id: number;
  serviceId: number;
  serviceName: string;
  serviceImage: string;
  category: string;
  price: number;
  userId: number;
  userName: string;
  userEmail: string;
  userPhone: string;
  bookingDate: string;
  bookingTime: string;
  address: string;
  notes: string;
  status: string;
  amount: number;
}

const bookingService = {
  createBooking:  (data: BookingPayload)      => apiClient.post<BackendBooking>('/bookings', data),
  getMyBookings:  ()                          => apiClient.get<BackendBooking[]>('/bookings/my'),
  getAllBookings:  ()                          => apiClient.get<BackendBooking[]>('/bookings'),
  getBookingById: (id: number)                => apiClient.get<BackendBooking>(`/bookings/${id}`),
  updateStatus:   (id: number, status: string)=> apiClient.put<BackendBooking>(`/bookings/${id}/status`, { status }),
  cancelBooking:  (id: number)                => apiClient.put<BackendBooking>(`/bookings/${id}/cancel`, {}),
  deleteBooking:  (id: number)                => apiClient.delete(`/bookings/${id}`),
};

export default bookingService;