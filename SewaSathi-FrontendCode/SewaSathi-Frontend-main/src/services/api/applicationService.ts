import { apiClient } from '../../config/apiClient';

export interface ProfessionalApplicationData {
  fullName: string; email: string; phone: string; serviceTypes: string;
  experience: string; address: string;
  panCardImage: string; citizenshipImage1: string; citizenshipImage2: string;
}

export interface ApplicationResponse {
  id: number; userId: number; fullName: string; email: string; phone: string;
  serviceTypes: string; experience: string; address: string;
  panCardImage: string; citizenshipImage1: string; citizenshipImage2: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedDate: string; reviewedDate: string | null; rejectionReason: string | null;
  user?: { id: number; role: string; status: string; fullName: string; email: string; };
}

const applicationService = {
  submitApplication:    (userId: number, data: ProfessionalApplicationData) =>
    apiClient.post<ApplicationResponse>(`/applications/submit?userId=${userId}`, data),
  getAllApplications:   () => apiClient.get<ApplicationResponse[]>('/applications/all'),
  getApplicationsByStatus: (status: 'PENDING'|'APPROVED'|'REJECTED') =>
    apiClient.get<ApplicationResponse[]>(`/applications/status/${status}`),
  getApplicationById:  (id: number) => apiClient.get<ApplicationResponse>(`/applications/${id}`),
  getUserApplication:  (userId: number|string) => apiClient.get<ApplicationResponse>(`/applications/user/${userId}`),
  approveApplication:  (id: number, adminNotes = '') =>
    apiClient.put<ApplicationResponse>(`/applications/${id}/approve`, { adminNotes }),
  rejectApplication:   (id: number, rejectionReason: string) =>
    apiClient.put<ApplicationResponse>(`/applications/${id}/reject`, { rejectionReason }),
  deleteApplication:   (id: number) => apiClient.delete(`/applications/${id}`),
};

export default applicationService;