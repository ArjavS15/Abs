export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// Grammar Checker
export interface GrammarError {
  offset: number;
  length: number;
  word: string;
  message: string;
  suggestions: string[];
  rule: string;
  category: string;
}

export interface GrammarResponse {
  original_text: string;
  corrected_text: string;
  errors: GrammarError[];
  total_errors: number;
}

// Paraphraser
export interface ParaphraseRequest {
  text: string;
  mode: 'standard' | 'fluency' | 'formal' | 'creative';
  strength: number;
}

export interface ParaphraseResponse {
  original_text: string;
  paraphrased_text: string;
  mode: string;
  strength: number;
}

// Plagiarism
export interface PlagiarismMatch {
  document_id: string;
  title: string;
  text_preview: string;
  similarity_score: number;
}

export interface PlagiarismResponse {
  plagiarism_percentage: number;
  matched_sources: PlagiarismMatch[];
  verdict: string;
  total_sources_checked: number;
}

// AI Detector
export interface AIDetectorResponse {
  verdict: string;
  ai_probability: number;
  confidence_score: number;
  reasoning: string;
  is_ai: boolean;
  threshold: number;
}

// Humanizer
export interface HumanizeResponse {
  original_text: string;
  humanized_text: string;
}

// File Upload
export interface FileUploadResponse {
  filename: string;
  file_type: string;
  file_size_mb: number;
  extracted_text: string;
  text_length: number;
}

// Admin
export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminAnalytics {
  users: {
    total: number;
    active: number;
    inactive: number;
  };
  checks: {
    total: number;
    grammar: number;
    plagiarism: number;
    ai_detection: number;
    paraphrase: number;
    humanize: number;
    file_uploads: number;
  };
  ai_detection_stats: {
    ai_generated: number;
    human_written: number;
    total_analyzed: number;
  };
}

export interface SystemSettings {
  grammar_checker_enabled: boolean;
  paraphraser_enabled: boolean;
  plagiarism_checker_enabled: boolean;
  ai_detector_enabled: boolean;
  humanizer_enabled: boolean;
  ai_detection_threshold: number;
  plagiarism_threshold: number;
  max_file_size_mb: number;
  updated_at?: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  input_text?: string;
  output_data?: any;
  timestamp: string;
  ip_address?: string;
}

export interface HistoryItem {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  input_text?: string;
  output_data?: any;
  timestamp: string;
  ip_address?: string;
  type?: string;
  prediction?: string;
  confidence?: number;
  preview?: string;
}
