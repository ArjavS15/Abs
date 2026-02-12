import axios from 'axios';
import { AuthResponse, AnalyzeResponse, HistoryItem, HumanizeResponse } from './types';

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

  // Analysis
  analyzeText: async (text: string): Promise<AnalyzeResponse> => {
    const formData = new FormData();
    formData.append('type', 'text');
    formData.append('data', text);

    const response = await axios.post(`${API}/analyze`, formData, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  analyzeFile: async (file: File, type: 'image' | 'video'): Promise<AnalyzeResponse> => {
    const formData = new FormData();
    formData.append('type', type);
    formData.append('file', file);

    const response = await axios.post(`${API}/analyze`, formData, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Humanize
  humanize: async (text: string): Promise<HumanizeResponse> => {
    const response = await axios.post(
      `${API}/humanize`,
      { text },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // History
  getHistory: async (): Promise<HistoryItem[]> => {
    const response = await axios.get(`${API}/history`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },
};
