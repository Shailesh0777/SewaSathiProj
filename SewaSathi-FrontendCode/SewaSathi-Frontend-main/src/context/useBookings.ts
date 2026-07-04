import { useContext } from 'react';
import { BookingsContext, type BookingsContextType } from './BookingsContext';

export const useBookings = (): BookingsContextType => {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used within <BookingsProvider>');
  return ctx;
};