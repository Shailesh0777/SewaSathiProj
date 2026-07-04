import { createContext, useState, useCallback, type ReactNode } from 'react';
import applicationService, { type ApplicationResponse } from '../services/api/applicationService';

export interface ProfessionalApplication {
  id: string;
  userId?: string; 
  fullName: string; 
  email: string; 
  phone: string;
  serviceType: string[];   // always an array for UI
  serviceTypes?: string;   // raw comma string from backend
  experience: string; address: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedDate: string;
  panCardImage?: string; 
  citizenshipImage1?: string; 
  citizenshipImage2?: string;
  rejectionReason?: string | null;
}

export interface ApplicationsContextType {
  applications: ProfessionalApplication[];
  addApplication: (data: Omit<ProfessionalApplication, 'id' | 'status' | 'submittedDate'>) => Promise<void>;
  approveApplication: (id: string) => Promise<void>;
  rejectApplication: (id: string, reason: string) => Promise<void>;
  removeApplication: (id: string) => void;
  getApplicationById: (id: string) => ProfessionalApplication | undefined;
  fetchApplications: (status?: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const ApplicationsContext = createContext<ApplicationsContextType | undefined>(undefined);
export { ApplicationsContext };

function normalize(app: ApplicationResponse): ProfessionalApplication {
  return {
    id:               String(app.id),
    userId:           String(app.userId),
    fullName:         app.fullName,
    email:            app.email,
    phone:            app.phone,
    serviceType:      app.serviceTypes ? app.serviceTypes.split(',').map(s => s.trim()) : [],
    serviceTypes:     app.serviceTypes,
    experience:       app.experience,
    address:          app.address,
    status:           app.status.toLowerCase() as 'pending' | 'approved' | 'rejected',
    submittedDate:    app.submittedDate,
    panCardImage:     app.panCardImage,
    citizenshipImage1:app.citizenshipImage1,
    citizenshipImage2:app.citizenshipImage2,
    rejectionReason:  app.rejectionReason,
  };
}

export const ApplicationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [applications, setApplications] = useState<ProfessionalApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const fetchApplications = useCallback(async (status?: string) => {
    setLoading(true); setError(null);
    try {
      const res = status
        ? await applicationService.getApplicationsByStatus(status as 'PENDING' | 'APPROVED' | 'REJECTED')
        : await applicationService.getAllApplications();
      if (!res.success || !Array.isArray(res.data)) throw new Error(res.error ?? 'No data');
      setApplications((res.data as ApplicationResponse[]).map(normalize));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to fetch applications';
      setError(msg); setApplications([]);
    } finally { setLoading(false); }
  }, []);

  const addApplication = useCallback(async (data: Omit<ProfessionalApplication, 'id' | 'status' | 'submittedDate'>) => {
    setError(null);
    if (!data.userId) throw new Error('User ID missing. Please log in again.');
    const payload = {
      fullName:         data.fullName,
      email:            data.email,
      phone:            data.phone,
      serviceTypes:     Array.isArray(data.serviceType) ? data.serviceType.join(',') : (data.serviceTypes ?? ''),
      experience:       data.experience,
      address:          data.address,
      panCardImage:     data.panCardImage ?? '',
      citizenshipImage1:data.citizenshipImage1 ?? '',
      citizenshipImage2:data.citizenshipImage2 ?? '',
    };
    const res = await applicationService.submitApplication(Number(data.userId), payload);
    if (!res.success) throw new Error(res.error ?? 'Submission failed');
  }, []);

  const approveApplication = useCallback(async (id: string) => {
    setError(null);
    const res = await applicationService.approveApplication(Number(id));
    if (!res.success) throw new Error(res.error ?? 'Approval failed');
    setApplications(prev => prev.filter(a => a.id !== id));
  }, []);

  const rejectApplication = useCallback(async (id: string, reason: string) => {
    setError(null);
    const res = await applicationService.rejectApplication(Number(id), reason);
    if (!res.success) throw new Error(res.error ?? 'Rejection failed');
    setApplications(prev => prev.filter(a => a.id !== id));
  }, []);

  const removeApplication = useCallback((id: string) => {
    setApplications(prev => prev.filter(a => a.id !== id));
  }, []);

  const getApplicationById = useCallback((id: string) => applications.find(a => a.id === id), [applications]);

  return (
    <ApplicationsContext.Provider value={{
      applications, addApplication, approveApplication, rejectApplication,
      removeApplication, getApplicationById, fetchApplications, loading, error,
    }}>
      {children}
    </ApplicationsContext.Provider>
  );
};
