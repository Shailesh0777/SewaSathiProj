import React, { createContext, useState, useCallback, type ReactNode } from 'react';

const BASE_URL = 'http://localhost:8080/api';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Booking {
  provider: ReactNode;
  id: string;
  serviceId: number;
  serviceName: string;
  serviceImage: string;
  category: string;
  price: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  bookingDate: string;
  bookingTime: string;
  address: string;
  notes: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  amount: number;
  technicianId?: number;
  technicianName?: string;
  paymentMethod?: string;
  // UI helpers
  title: string;
  image: string;
  date: string;
  time: string;
  total: string;
}

export interface CreateBookingPayload {
  serviceId: number;
  bookingDate?: string;
  bookingTime?: string;
  address?: string;
  notes?: string;
  technicianId?: number;
  paymentMethod?: string;
}

export interface BookingsContextType {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  fetchMyBookings: () => Promise<void>;
  addBooking: (payload: CreateBookingPayload) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<void>;
  getConfirmedBookings: () => Booking[];
  getBookingById: (id: string) => Booking | undefined;
}

// ── Helper: normalize raw backend booking ────────────────────────────────────
function normalize(raw: Record<string, unknown>): Booking {
  const amount = Number(raw.amount ?? 0);
  const serviceName = String(raw.serviceName ?? '');
  return {
    provider: raw.serviceImage ? <img src={String(raw.serviceImage)} alt={serviceName} className="w-8 h-8 rounded-full object-cover" /> : <span className="text-2xl">🛠️</span>,
    id:           String(raw.id ?? ''),
    serviceId:    Number(raw.serviceId ?? 0),
    serviceName,
    serviceImage: String(raw.serviceImage ?? '🛠️'),
    category:     String(raw.category ?? ''),
    price:        `Rs. ${amount.toLocaleString()}`,
    userId:       String(raw.userId ?? ''),
    userName:     String(raw.userName ?? ''),
    userEmail:    String(raw.userEmail ?? ''),
    userPhone:    String(raw.userPhone ?? ''),
    bookingDate:  String(raw.bookingDate ?? ''),
    bookingTime:  String(raw.bookingTime ?? ''),
    address:      String(raw.address ?? ''),
    notes:        String(raw.notes ?? ''),
    status:       (String(raw.status ?? 'PENDING').toUpperCase()) as Booking['status'],
    amount,
    technicianId:   raw.technicianId ? Number(raw.technicianId) : undefined,
    technicianName: raw.technicianName ? String(raw.technicianName) : undefined,
    paymentMethod:  raw.paymentMethod ? String(raw.paymentMethod) : undefined,
    // UI helpers
    title: serviceName,
    image: String(raw.serviceImage ?? '🛠️'),
    date:  String(raw.bookingDate ?? ''),
    time:  String(raw.bookingTime ?? ''),
    total: `Rs. ${amount.toLocaleString()}`,
  };
}

// ── Helper: get auth header ──────────────────────────────────────────────────
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('authToken') ?? '';
  return {
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

// ── Context ───────────────────────────────────────────────────────────────────
export const BookingsContext = createContext<BookingsContextType | undefined>(undefined);

export const BookingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  // ── GET /api/bookings/my ────────────────────────────────────────────────
  const fetchMyBookings = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res  = await fetch(`${BASE_URL}/bookings/my`, {
        headers: getAuthHeaders(),
      });

      if (res.status === 401) {
        setError('Session expired. Please login again.');
        return;
      }

      const data = await res.json();

      if (data.success && Array.isArray(data.data)) {
        setBookings((data.data as Record<string, unknown>[]).map(normalize));
      } else {
        setError(data.error ?? 'Failed to fetch bookings');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── POST /api/bookings ──────────────────────────────────────────────────
  const addBooking = useCallback(async (payload: CreateBookingPayload): Promise<Booking> => {
    setError(null);

    // Build request body — only include fields that have values
    const body: Record<string, unknown> = {
      serviceId: payload.serviceId,
    };

    if (payload.bookingDate && payload.bookingDate.trim() !== '') {
      body.bookingDate = payload.bookingDate;
    }
    if (payload.bookingTime && payload.bookingTime.trim() !== '') {
      // Backend expects HH:mm:ss format
      const time = payload.bookingTime.trim();
      // Convert "08 AM" format to "08:00:00"
      if (time.includes('AM') || time.includes('PM')) {
        const parts  = time.split(' ');
        const hour   = parseInt(parts[0]);
        const isPM   = parts[1] === 'PM';
        let hour24   = hour;
        if (isPM && hour !== 12) hour24 = hour + 12;
        if (!isPM && hour === 12) hour24 = 0;
        body.bookingTime = `${String(hour24).padStart(2, '0')}:00:00`;
      } else {
        body.bookingTime = time.includes(':') ? time : `${time}:00:00`;
      }
    }
    if (payload.address && payload.address.trim() !== '') {
      body.address = payload.address.trim();
    }
    if (payload.notes && payload.notes.trim() !== '') {
      body.notes = payload.notes.trim();
    }
    if (payload.technicianId) {
      body.technicianId = payload.technicianId;
    }

    console.log('[BookingsContext] POST /api/bookings →', body);

    const res = await fetch(`${BASE_URL}/bookings`, {
      method:  'POST',
      headers: getAuthHeaders(),
      body:    JSON.stringify(body),
    });

    if (res.status === 401) {
      throw new Error('Session expired. Please login again and try again.');
    }

    if (res.status === 403) {
      throw new Error('You do not have permission to create bookings.');
    }

    const data = await res.json();
    console.log('[BookingsContext] booking response →', data);

    if (!data.success || !data.data) {
      throw new Error(data.error ?? 'Booking failed. Please try again.');
    }

    const booking = normalize(data.data as Record<string, unknown>);
    setBookings(prev => [booking, ...prev]);
    return booking;
  }, []);

  // ── PUT /api/bookings/{id}/cancel ───────────────────────────────────────
  const cancelBooking = useCallback(async (bookingId: string) => {
    setError(null);

    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
      method:  'PUT',
      headers: getAuthHeaders(),
      body:    JSON.stringify({}),
    });

    if (res.status === 401) throw new Error('Session expired. Please login again.');
    if (res.status === 403) throw new Error('You can only cancel your own bookings.');

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.error ?? 'Cancel failed');
    }

    setBookings(prev =>
      prev.map(b => b.id === bookingId
        ? { ...b, status: 'CANCELLED' as const }
        : b
      )
    );
  }, []);

  const getConfirmedBookings = useCallback(() =>
    bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'PENDING'),
  [bookings]);

  const getBookingById = useCallback((id: string) =>
    bookings.find(b => b.id === id),
  [bookings]);

  return (
    <BookingsContext.Provider value={{
      bookings, loading, error,
      fetchMyBookings, addBooking, cancelBooking,
      getConfirmedBookings, getBookingById,
    }}>
      {children}
    </BookingsContext.Provider>
  );
};
