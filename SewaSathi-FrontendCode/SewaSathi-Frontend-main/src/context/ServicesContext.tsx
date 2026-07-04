import React, { createContext, useState, useCallback, type ReactNode } from 'react';
import { apiClient } from '../config/apiClient';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  active: boolean;
  // Derived UI helpers (mapped from backend fields)
  title: string;
  provider: string;
  reviews: number;
  image: string;
  priceDisplay: string;
  unit: string;
  featured: boolean;
}

export interface ServicesContextType {
  services: Service[];
  categories: string[];
  loading: boolean;
  error: string | null;
  fetchServices: () => Promise<void>;
  fetchByCategory: (category: string) => Promise<void>;
  getServiceById: (id: number) => Service | undefined;
  getFeatured: (limit?: number) => Service[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const CATEGORY_ICON_MAP: Record<string, string> = {
  Electrical: '⚡',
  Plumbing: '🔧',
  Laptop: '💻',
  'Laptop Repair': '💻',
  AC: '❄️',
  'AC Repair': '❄️',
  WashingMachine: '🚮',
  Cleaning: '🧹',
  Electronics: '🔌',
};

function normalize(raw: Record<string, unknown>): Service {
  const price = Number(raw.price ?? 0);
  const category = String(raw.category ?? '');
  return {
    id:           Number(raw.id),
    name:         String(raw.name ?? ''),
    description:  String(raw.description ?? ''),
    price,
    category,
    imageUrl:     String(raw.imageUrl ?? ''),
    rating:       Number(raw.rating ?? 0),
    reviewCount:  Number(raw.reviewCount ?? 0),
    active:       Boolean(raw.active ?? true),
    // UI aliases
    title:        String(raw.name ?? ''),
    provider:     'Sewa Sathi',
    reviews:      Number(raw.reviewCount ?? 0),
    image:        CATEGORY_ICON_MAP[category] ?? '🛠️',
    priceDisplay: `Rs. ${price.toLocaleString()}`,
    unit:         '',
    featured:     Boolean(raw.featured ?? false),
  };
}

// ── Context ───────────────────────────────────────────────────────────────────
export const ServicesContext = createContext<ServicesContextType | undefined>(undefined);

export const ServicesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [services,   setServices]   = useState<Service[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await apiClient.get<unknown[]>('/services');
      if (!res.success || !Array.isArray(res.data)) throw new Error(res.error ?? 'Failed to load services');
      const mapped = (res.data as Record<string, unknown>[]).map(normalize);
      setServices(mapped);
      // Derive unique categories
      const cats = Array.from(new Set(mapped.map(s => s.category))).sort();
      setCategories(['All', ...cats]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByCategory = useCallback(async (category: string) => {
    if (category === 'All') { fetchServices(); return; }
    setLoading(true); setError(null);
    try {
      const res = await apiClient.get<unknown[]>(`/services/category/${encodeURIComponent(category)}`);
      if (!res.success || !Array.isArray(res.data)) throw new Error(res.error ?? 'Failed');
      setServices((res.data as Record<string, unknown>[]).map(normalize));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [fetchServices]);

  const getServiceById = useCallback((id: number) => services.find(s => s.id === id), [services]);

  const getFeatured = useCallback((limit = 6) =>
    services.filter(s => s.active).slice(0, limit), [services]);

  return (
    <ServicesContext.Provider value={{
      services, categories, loading, error,
      fetchServices, fetchByCategory, getServiceById, getFeatured,
    }}>
      {children}
    </ServicesContext.Provider>
  );
};
