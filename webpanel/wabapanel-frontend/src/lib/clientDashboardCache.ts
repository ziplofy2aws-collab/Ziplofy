import { dashboardApi } from '@/lib/api';

// Session-scoped stale-while-revalidate cache for the client dashboard.
// Revisits render the cached payload instantly while a silent refetch runs.

let cache: unknown = null;
let inflight: Promise<unknown> | null = null;

export function requestClientDashboard<T>(): Promise<T | null> {
  if (!inflight) {
    inflight = dashboardApi
      .getClientDashboard()
      .then((res) => {
        cache = res.data.data || null;
        return cache;
      })
      .catch(() => cache)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight as Promise<T | null>;
}

export function getClientDashboardCache<T>(): T | null {
  return (cache as T | null) ?? null;
}

/** Fire-and-forget warm — called on Dashboard link hover so the first visit is instant. */
export function warmClientDashboard() {
  void requestClientDashboard();
}
