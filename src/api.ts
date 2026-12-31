import type {
  AdminOverviewResponse,
  ChannelSnapshot,
  EnquiryRecord,
  PoemEntry,
  SiteDataResponse,
  SiteSettings,
} from './types.ts';

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export function fetchSiteData(): Promise<SiteDataResponse> {
  return apiRequest<SiteDataResponse>('/api/site-data');
}

export function trackEvent(
  type: 'page_view' | 'video_play' | 'poem_read',
  label: string,
): void {
  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, label }),
  }).catch(() => {});
}

export function fetchEnquiryChallenge(): Promise<{ question: string; token: string }> {
  return apiRequest('/api/enquiries/challenge');
}

export function submitEnquiry(payload: {
  fullName: string;
  email: string;
  mobile: string;
  enquiryType: string;
  subject: string;
  message: string;
  consentAccepted: boolean;
  challengeToken: string;
  challengeAnswer: string;
  website: string;
}): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Auth
export function fetchAuthStatus(): Promise<{
  setupRequired: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}> {
  return apiRequest('/api/auth/status');
}

export function setupAdminPassword(
  password: string,
): Promise<{ token: string; expiresAt: number }> {
  return apiRequest('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function loginAdmin(
  password: string,
): Promise<{ token: string; expiresAt: number }> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin(token: string): Promise<{ ok: boolean }> {
  return apiRequest('/api/auth/logout', { method: 'POST' }, token);
}

// Admin operations
export function fetchAdminOverview(token: string): Promise<AdminOverviewResponse> {
  return apiRequest('/api/admin/overview', {}, token);
}

export function updateEnquiryReadStatus(
  token: string,
  id: string,
  isRead: boolean,
): Promise<EnquiryRecord> {
  return apiRequest(
    `/api/admin/enquiries/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify({ isRead }) },
    token,
  );
}

export function deleteEnquiry(token: string, id: string): Promise<{ ok: boolean }> {
  return apiRequest(
    `/api/admin/enquiries/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token,
  );
}

export function createPoem(
  token: string,
  payload: Omit<PoemEntry, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<PoemEntry> {
  return apiRequest(
    '/api/admin/poetry',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export function updatePoem(
  token: string,
  id: string,
  payload: Partial<Omit<PoemEntry, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<PoemEntry> {
  return apiRequest(
    `/api/admin/poetry/${encodeURIComponent(id)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token,
  );
}

export function deletePoem(token: string, id: string): Promise<{ ok: boolean }> {
  return apiRequest(
    `/api/admin/poetry/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token,
  );
}

export function saveFeaturedVideos(
  token: string,
  featuredVideoIds: string[],
): Promise<{ featuredVideoIds: string[] }> {
  return apiRequest(
    '/api/admin/featured-videos',
    { method: 'PUT', body: JSON.stringify({ featuredVideoIds }) },
    token,
  );
}

export function syncYouTubeChannel(token: string): Promise<ChannelSnapshot> {
  return apiRequest('/api/admin/youtube/sync', { method: 'POST' }, token);
}

export function updateSiteSettings(
  token: string,
  payload: Partial<SiteSettings>,
): Promise<SiteSettings> {
  return apiRequest(
    '/api/admin/settings',
    { method: 'PUT', body: JSON.stringify(payload) },
    token,
  );
}
