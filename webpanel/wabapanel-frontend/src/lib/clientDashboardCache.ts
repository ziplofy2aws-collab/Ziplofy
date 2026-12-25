import api, { dashboardApi } from '@/lib/api';

// Session-scoped stale-while-revalidate cache, keyed by request.
// Revisits render the cached payload instantly while a silent refetch runs.

type Entry = { data: unknown; inflight: Promise<unknown> | null };
const caches = new Map<string, Entry>();

export function cachedRequest<T>(key: string, fetch: () => Promise<T>): Promise<T | null> {
  let entry = caches.get(key);
  if (!entry) {
    entry = { data: null, inflight: null };
    caches.set(key, entry);
  }
  if (!entry.inflight) {
    entry.inflight = fetch()
      .then((d) => {
        entry.data = d;
        return d;
      })
      .catch(() => entry.data)
      .finally(() => {
        entry.inflight = null;
      });
  }
  return entry.inflight as Promise<T | null>;
}

export function getCached<T>(key: string): T | null {
  return (caches.get(key)?.data as T | null) ?? null;
}

const DASHBOARD_KEY = 'dashboard/client';

export function requestClientDashboard<T>(): Promise<T | null> {
  return cachedRequest<T>(DASHBOARD_KEY, () => dashboardApi.getClientDashboard().then((res) => res.data.data));
}

export function getClientDashboardCache<T>(): T | null {
  return getCached<T>(DASHBOARD_KEY);
}

/** Fire-and-forget warm — called on Dashboard link hover so the first visit is instant. */
export function warmClientDashboard() {
  void requestClientDashboard();
}

/** Warm the Analytics page (default 30-day range) on nav-link hover. */
export function warmClientAnalytics() {
  void cachedRequest('dashboard/client?days=30', () => api.get('/dashboard/client?days=30'));
}
