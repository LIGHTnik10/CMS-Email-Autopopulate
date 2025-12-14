import { Advertisement, ParsedAdData, Settings, AIProvider } from '../types';

const API_BASE = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

// Advertisement API
export async function fetchAds(filters?: { status?: string; search?: string }): Promise<Advertisement[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.search) params.set('search', filters.search);

  const url = `${API_BASE}/ads${params.toString() ? `?${params}` : ''}`;
  const response = await fetch(url);
  return handleResponse<Advertisement[]>(response);
}

export async function fetchAd(id: number): Promise<Advertisement> {
  const response = await fetch(`${API_BASE}/ads/${id}`);
  return handleResponse<Advertisement>(response);
}

export async function createAd(ad: Omit<Advertisement, 'id' | 'created_at' | 'updated_at'>): Promise<Advertisement> {
  const response = await fetch(`${API_BASE}/ads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ad)
  });
  return handleResponse<Advertisement>(response);
}

export async function updateAd(id: number, ad: Partial<Advertisement>): Promise<Advertisement> {
  const response = await fetch(`${API_BASE}/ads/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ad)
  });
  return handleResponse<Advertisement>(response);
}

export async function deleteAd(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/ads/${id}`, {
    method: 'DELETE'
  });
  return handleResponse<void>(response);
}

// AI API
export async function parseEmail(emailContent: string, provider?: AIProvider): Promise<ParsedAdData> {
  const response = await fetch(`${API_BASE}/ai/parse-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email_content: emailContent, provider })
  });
  const result = await handleResponse<{ success: boolean; data: ParsedAdData }>(response);
  return result.data;
}

// Settings API
export async function fetchSettings(): Promise<Settings> {
  const response = await fetch(`${API_BASE}/ai/settings`);
  return handleResponse<Settings>(response);
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  const response = await fetch(`${API_BASE}/ai/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  return handleResponse<void>(response);
}
