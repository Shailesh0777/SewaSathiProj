/**
 * apiClient.ts — single Axios instance, JWT auto-attached, 401 global handler
 */
import axios, { type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

const BASE_URL = (import.meta as unknown as Record<string, Record<string, string>>).env?.VITE_API_URL ?? 'http://localhost:8080/api';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('authToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  error => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (res: AxiosResponse) => res,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

async function request<T>(
  method: 'get' | 'post' | 'put' | 'delete' | 'patch',
  endpoint: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  try {
    const res = await axiosInstance.request<ApiResponse<T>>({ method, url: endpoint, data: body });
    // Backend always returns { success, data, message, error }
    return res.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const msg = error.response?.data?.error || error.response?.data?.message || error.message || 'Request failed';
      return { success: false, error: msg };
    }
    return { success: false, error: 'Unexpected error occurred' };
  }
}

export const apiClient = {
  get:    <T>(ep: string)               => request<T>('get',    ep),
  post:   <T>(ep: string, body: unknown) => request<T>('post',   ep, body),
  put:    <T>(ep: string, body: unknown) => request<T>('put',    ep, body),
  delete: <T>(ep: string)               => request<T>('delete', ep),
  patch:  <T>(ep: string, body: unknown) => request<T>('patch',  ep, body),
  setAuthToken: (t: string) => localStorage.setItem('authToken', t),
  clearAuthToken: ()        => localStorage.removeItem('authToken'),
};