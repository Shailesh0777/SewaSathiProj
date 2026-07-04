import { useContext } from 'react';
import { TechnicianContext, type TechnicianContextType } from './TechnicianContext';

export const useTechnician = (): TechnicianContextType => {
  const ctx = useContext(TechnicianContext);
  if (!ctx) throw new Error('useTechnician must be used within <TechnicianProvider>');
  return ctx;
};