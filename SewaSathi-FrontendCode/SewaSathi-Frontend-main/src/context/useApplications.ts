import { useContext } from 'react';
import { ApplicationsContext, type ApplicationsContextType } from './ApplicationsContext';

export const useApplications = (): ApplicationsContextType => {
  const ctx = useContext(ApplicationsContext);
  if (!ctx) throw new Error('useApplications must be used within <ApplicationsProvider>');
  return ctx;
};