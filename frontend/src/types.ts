export interface Advertisement {
  id?: number;
  title: string;
  description: string | null;
  image_url: string | null;
  client_name: string | null;
  client_email: string | null;
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  status: 'draft' | 'active' | 'paused' | 'expired';
  target_audience: string | null;
  placement_zone: string | null;
  raw_email: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ParsedAdData {
  title: string | null;
  description: string | null;
  image_url: string | null;
  client_name: string | null;
  client_email: string | null;
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  target_audience: string | null;
  placement_zone: string | null;
  confidence: {
    [key: string]: 'explicit' | 'inferred' | 'unknown';
  };
}

export interface Settings {
  openai_api_key: string | null;
  claude_api_key: string | null;
  preferred_ai_provider: 'openai' | 'claude';
}

export type AIProvider = 'openai' | 'claude';
