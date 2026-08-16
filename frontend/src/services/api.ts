import axios from 'axios';
import type { AggregateStats, Instansi, Laporan, User } from '../types';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lapor_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  // Public Tracking (M-001)
  trackReport: async (ticket: string): Promise<Laporan> => {
    const response = await api.get<{ success: boolean; data: Laporan }>(`/public/reports/track/${ticket}`);
    return response.data.data;
  },

  // Map markers (M-001 / REQ-F-004)
  getMapReports: async (): Promise<Laporan[]> => {
    const response = await api.get<{ success: boolean; data: Laporan[] }>('/public/reports/map');
    return response.data.data;
  },

  // Create public report
  createReport: async (data: {
    instansi_id: number;
    judul: string;
    deskripsi: string;
    kategori: string;
    latitude: number;
    longitude: number;
    is_private: boolean;
  }): Promise<Laporan> => {
    const response = await api.post<{ success: boolean; data: Laporan }>('/public/reports', data);
    return response.data.data;
  },

  // List instansi for dropdowns
  getInstansiList: async (): Promise<Instansi[]> => {
    const response = await api.get<{ success: boolean; data: Instansi[] }>('/public/instansi');
    return response.data.data;
  },

  // National aggregate stats (REQ-F-004)
  getAggregateStats: async (): Promise<AggregateStats> => {
    const response = await api.get<{ success: boolean; data: AggregateStats }>('/public/statistics/aggregate');
    return response.data.data;
  },

  // Export engine URL builder (M-003)
  getExportUrl: (format: string): string => {
    return `/api/v1/public/statistics/export?format=${format}`;
  },

  // Citizen Rating (M-007)
  submitRating: async (ticket: string, rating: number, review?: string) => {
    const response = await api.post(`/public/reports/${ticket}/rating`, { rating, review });
    return response.data;
  },

  // Auth (M-008)
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    const response = await api.post<{ success: boolean; data: { token: string; user: User } }>('/auth/login', { email, password });
    if (response.data.success) {
      localStorage.setItem('lapor_auth_token', response.data.data.token);
      localStorage.setItem('lapor_user', JSON.stringify(response.data.data.user));
    }
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('lapor_auth_token');
      localStorage.removeItem('lapor_user');
    }
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem('lapor_user');
    return stored ? JSON.parse(stored) : null;
  },

  // Agency Resolution (M-002)
  getAgencyReports: async () => {
    const response = await api.get('/agency/reports');
    return response.data.data;
  },

  resolveReport: async (id: number, file: File, keterangan: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('keterangan_tindak_lanjut', keterangan);

    const response = await api.post(`/agency/reports/${id}/resolve`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  updateReportStatus: async (id: number, status: string) => {
    const response = await api.put(`/agency/reports/${id}/status`, { status });
    return response.data.data;
  }
};
