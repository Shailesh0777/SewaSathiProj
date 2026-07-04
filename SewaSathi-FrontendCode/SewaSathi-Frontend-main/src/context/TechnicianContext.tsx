import React, { createContext, useState, useCallback, type ReactNode } from 'react';
import { apiClient } from '../config/apiClient';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Technician {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  userId: number | null;
  rating: number;
  completedJobs: number;
  specializations: string[];
  avatar: string;

  // Professional details from application/provider data
  serviceTypes?: string;
  experience?: string;
  address?: string;
  panCardImage?: string;
  citizenshipImage1?: string;
  citizenshipImage2?: string;
}

export interface TechnicianContextType {
  technicians: Technician[];
  selectedTechnician: Technician | null;
  loading: boolean;
  error: string | null;
  fetchTechnicians: () => Promise<void>;
  selectTechnician: (t: Technician | null) => void;
  getTechnicianById: (id: number) => Technician | undefined;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const valueToString = (value: unknown): string | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  return String(value);
};

const getNestedObject = (
  raw: Record<string, unknown>,
  key: string
): Record<string, unknown> => {
  const value = raw[key];

  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
};

const getFirstNestedString = (
  raw: Record<string, unknown>,
  keys: string[]
): string | undefined => {
  const user = getNestedObject(raw, 'user');
  const provider = getNestedObject(raw, 'provider');
  const application = getNestedObject(raw, 'application');
  const technician = getNestedObject(raw, 'technician');

  for (const key of keys) {
    const direct = valueToString(raw[key]);
    if (direct) return direct;

    const fromUser = valueToString(user[key]);
    if (fromUser) return fromUser;

    const fromProvider = valueToString(provider[key]);
    if (fromProvider) return fromProvider;

    const fromApplication = valueToString(application[key]);
    if (fromApplication) return fromApplication;

    const fromTechnician = valueToString(technician[key]);
    if (fromTechnician) return fromTechnician;
  }

  return undefined;
};

// ── Normalize backend response ────────────────────────────────────────────────
function normalize(raw: Record<string, unknown>): Technician {
  const user = getNestedObject(raw, 'user');

  const name =
    getFirstNestedString(raw, [
      'name',
      'fullName',
      'providerName',
      'technicianName',
    ]) ?? 'Technician';

  const id = Number(
    raw.id ??
      raw._id ??
      raw.technicianId ??
      raw.providerId ??
      user.id ??
      0
  );

  return {
    id,
    name,

    email:
      getFirstNestedString(raw, [
        'email',
        'providerEmail',
        'technicianEmail',
      ]) ?? '',

    phone:
      getFirstNestedString(raw, [
        'phone',
        'mobile',
        'phoneNumber',
        'contact',
        'contactNumber',
      ]) ?? '',

    status: String(
      raw.status ??
        raw.accountStatus ??
        raw.approvalStatus ??
        'ACTIVE'
    ).toUpperCase(),

    userId:
      raw.userId || user.id
        ? Number(raw.userId ?? user.id)
        : null,

    rating: Number(raw.rating ?? 4.5),

    completedJobs: Number(
      raw.completedJobs ??
        raw.jobsCompleted ??
        raw.totalJobs ??
        0
    ),

    specializations: Array.isArray(raw.specializations)
      ? raw.specializations.map(String)
      : Array.isArray(raw.services)
        ? raw.services.map(String)
        : [],

    avatar: name ? name.charAt(0).toUpperCase() : 'T',

    serviceTypes: getFirstNestedString(raw, [
      'serviceTypes',
      'serviceType',
      'services',
      'category',
      'specialization',
      'specializations',
    ]),

    experience: getFirstNestedString(raw, [
      'experience',
      'yearsOfExperience',
      'workExperience',
    ]),

    address: getFirstNestedString(raw, [
      'address',
      'location',
      'currentAddress',
      'permanentAddress',
    ]),

    panCardImage: getFirstNestedString(raw, [
      'panCardImage',
      'pan_card_image',
      'panImage',
      'pan_image',
      'panCard',
      'pan_card',
      'panPhoto',
      'pan_photo',
      'panDocument',
      'pan_document',
    ]),

    citizenshipImage1: getFirstNestedString(raw, [
      'citizenshipImage1',
      'citizenship_image_1',
      'citizenship_image1',
      'citizenshipFront',
      'citizenship_front',
      'citizenshipFrontImage',
      'citizenship_front_image',
      'citizenshipImageFront',
      'citizenship_image_front',
      'citizenshipPhoto',
      'citizenship_photo',
      'citizenshipDocument',
      'citizenship_document',
      'citizenshipImage',
      'citizenship_image',
      'citizenship1',
    ]),

    citizenshipImage2: getFirstNestedString(raw, [
      'citizenshipImage2',
      'citizenship_image_2',
      'citizenship_image2',
      'citizenshipBack',
      'citizenship_back',
      'citizenshipBackImage',
      'citizenship_back_image',
      'citizenshipImageBack',
      'citizenship_image_back',
      'citizenshipBackPhoto',
      'citizenship_back_photo',
      'citizenshipSecondImage',
      'citizenship_second_image',
      'citizenshipBackSide',
      'citizenship_back_side',
      'citizenshipRear',
      'citizenship_rear',
      'citizenship2',
    ]),
  };
}

// ── Context ───────────────────────────────────────────────────────────────────
export const TechnicianContext = createContext<TechnicianContextType | undefined>(
  undefined
);

export const TechnicianProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [selectedTechnician, setSelectedTechnician] = useState<Technician | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // GET /api/technicians
  const fetchTechnicians = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.get<unknown[]>('/technicians');

      if (!res.success || !Array.isArray(res.data)) {
        throw new Error(res.error ?? 'Failed to fetch technicians');
      }

      console.log('[TechnicianContext] raw technicians:', res.data);

      const all = (res.data as Record<string, unknown>[]).map(normalize);

      const active = all.filter((t) => {
        const status = t.status.toUpperCase();

        return (
          status === 'ACTIVE' ||
          status === 'APPROVED' ||
          status === 'VERIFIED'
        );
      });

      console.log('[TechnicianContext] fetched:', all.length, '→ active:', active.length);
      console.log('[TechnicianContext] active technicians:', active);

      setTechnicians(active);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error';

      setError(msg);
      console.error('[TechnicianContext] error:', msg);
      setTechnicians([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const selectTechnician = useCallback((t: Technician | null) => {
    setSelectedTechnician(t);
  }, []);

  const getTechnicianById = useCallback(
    (id: number) => technicians.find((t) => t.id === id),
    [technicians]
  );

  return (
    <TechnicianContext.Provider
      value={{
        technicians,
        selectedTechnician,
        loading,
        error,
        fetchTechnicians,
        selectTechnician,
        getTechnicianById,
      }}
    >
      {children}
    </TechnicianContext.Provider>
  );
};
