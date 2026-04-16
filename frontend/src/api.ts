import axios from 'axios';
import {
  AuthResponse,
  GrammarResponse,
  ParaphraseRequest,
  ParaphraseResponse,
  PlagiarismResponse,
  AIDetectorResponse,
  HumanizeResponse,
  FileUploadResponse,
  AdminUser,
  AdminAnalytics,
  SystemSettings,
  ActivityLog
} from './types';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

let authToken: string | null = localStorage.getItem('token');

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

export const getAuthHeaders = () => {
  return authToken ? { Authorization: `Bearer ${authToken}` } : {};
};

export const api = {
  // Auth
  register: async (email: string, password: string, full_name: string): Promise<AuthResponse> => {
    const response = await axios.post(`${API}/auth/register`, { email, password, full_name });
    return response.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    return response.data;
  },

  // Grammar Checker
  checkGrammar: async (text: string, language: string = 'en-US'): Promise<GrammarResponse> => {
    const response = await axios.post(
      `${API}/grammar/check`,
      { text, language },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // Paraphraser
  paraphrase: async (request: ParaphraseRequest): Promise<ParaphraseResponse> => {
    const response = await axios.post(
      `${API}/paraphrase/`,
      request,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // Plagiarism Checker
  checkPlagiarism: async (text: string): Promise<PlagiarismResponse> => {
    const response = await axios.post(
      `${API}/plagiarism/check`,
      { text },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // AI Detector
  detectAI: async (text: string): Promise<AIDetectorResponse> => {
    const response = await axios.post(
      `${API}/ai-detector/`,
      { text },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // Humanizer
  humanize: async (text: string): Promise<HumanizeResponse> => {
    const response = await axios.post(
      `${API}/humanizer/`,
      { text },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // File Upload
  uploadFile: async (file: File): Promise<FileUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(
      `${API}/upload/file`,
      formData,
      { headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  // ===== ADMIN APIs =====
  admin: {
    // Users
    getAllUsers: async (): Promise<{ users: AdminUser[]; total: number }> => {
      const response = await axios.get(`${API}/admin/users`, { headers: getAuthHeaders() });
      return response.data;
    },

    deleteUser: async (userId: string): Promise<void> => {
      await axios.delete(`${API}/admin/users/${userId}`, { headers: getAuthHeaders() });
    },

    updateUserStatus: async (userId: string, isActive: boolean): Promise<void> => {
      await axios.patch(
        `${API}/admin/users/${userId}/status`,
        { is_active: isActive },
        { headers: getAuthHeaders() }
      );
    },

    // Analytics
    getAnalytics: async (): Promise<AdminAnalytics> => {
      const response = await axios.get(`${API}/admin/analytics`, { headers: getAuthHeaders() });
      return response.data;
    },

    // Logs
    getLogs: async (limit?: number, action?: string): Promise<{ logs: ActivityLog[]; total: number }> => {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit.toString());
      if (action) params.append('action', action);

      const response = await axios.get(`${API}/admin/logs?${params}`, { headers: getAuthHeaders() });
      return response.data;
    },

    // Settings
    getSettings: async (): Promise<SystemSettings> => {
      const response = await axios.get(`${API}/admin/settings`, { headers: getAuthHeaders() });
      return response.data;
    },

    updateSettings: async (settings: Partial<SystemSettings>): Promise<void> => {
      await axios.patch(`${API}/admin/settings`, settings, { headers: getAuthHeaders() });
    },

    // Documents
    getAllDocuments: async (limit?: number) => {
      const params = limit ? `?limit=${limit}` : '';
      const response = await axios.get(`${API}/admin/documents${params}`, { headers: getAuthHeaders() });
      return response.data;
    },

    deleteDocument: async (documentId: string): Promise<void> => {
      await axios.delete(`${API}/admin/documents/${documentId}`, { headers: getAuthHeaders() });
    },
  },
};
