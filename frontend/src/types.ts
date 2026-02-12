export interface User {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AnalyzeResponse {
  id: string;
  prediction: 'AI Generated' | 'Human Written' | 'Mixed';
  confidence: number;
  type: 'text' | 'image' | 'video';
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  prediction: string;
  confidence: number;
  type: string;
  timestamp: string;
  preview?: string;
}

export interface HumanizeResponse {
  original_text: string;
  humanized_text: string;
}