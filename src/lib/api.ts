const BASE = '/api';

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  auth: {
    register: (body: { email: string; username: string; password: string }) =>
      fetchApi('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      fetchApi('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => fetchApi('/auth/me'),
  },

  hotspots: {
    nearby: (lat: number, lng: number, radius = 5000) =>
      fetchApi(`/hotspots/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
    detail: (id: string) => fetchApi(`/hotspots/${id}`),
    content: (id: string, page = 1) =>
      fetchApi(`/hotspots/${id}/content?page=${page}`),
  },

  content: {
    uploadUrl: (contentType: string) =>
      fetchApi('/content/upload-url', { method: 'POST', body: JSON.stringify({ content_type: contentType }) }),
    submit: (data: Record<string, unknown>) =>
      fetchApi('/content', { method: 'POST', body: JSON.stringify(data) }),
    report: (id: string, reason: string) =>
      fetchApi(`/content/${id}/report`, { method: 'POST', body: JSON.stringify({ reason }) }),
  },

  trending: {
    global: () => fetchApi('/trending/global'),
  },

  locations: {
    search: (q: string) => fetchApi(`/locations/search?q=${encodeURIComponent(q)}`),
    save: (data: Record<string, unknown>) =>
      fetchApi('/locations/save', { method: 'POST', body: JSON.stringify(data) }),
  },

  feed: {
    recommended: () => fetchApi('/feed/recommended'),
  },
};
