import api, {
  dashboardApi, contactApi, templateApi, campaignApi, crmApi, pipelineApi,
  integrationApi, segmentApi, tagApi, dataFieldApi,
} from '@/lib/api';

// Session-scoped stale-while-revalidate cache, keyed by request.
// Revisits render the cached payload instantly while a silent refetch runs.

type Entry = { data: unknown; inflight: Promise<unknown> | null };
const caches = new Map<string, Entry>();

// sessionStorage persistence: even a full reload renders instantly from the
// last fetched payload (kept 15 min) while a silent refetch runs.
const SS_PREFIX = 'ccd:';
const SS_TTL = 15 * 60 * 1000;

function ssRead(key: string): unknown {
  try {
    const raw = sessionStorage.getItem(SS_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { t?: number; d?: unknown };
    if (!parsed.t || Date.now() - parsed.t > SS_TTL) return null;
    return parsed.d ?? null;
  } catch {
    return null;
  }
}

function ssWrite(key: string, data: unknown) {
  try {
    sessionStorage.setItem(SS_PREFIX + key, JSON.stringify({ t: Date.now(), d: data }));
  } catch {
    /* quota/full — memory cache still works */
  }
}

export function cachedRequest<T>(key: string, fetch: () => Promise<T>): Promise<T | null> {
  let entry = caches.get(key);
  if (!entry) {
    entry = { data: ssRead(key), inflight: null };
    caches.set(key, entry);
  }
  if (!entry.inflight) {
    entry.inflight = fetch()
      .then((d) => {
        entry.data = d;
        ssWrite(key, d);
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
  const entry = caches.get(key);
  if (entry) return (entry.data as T | null) ?? null;
  return (ssRead(key) as T | null) ?? null;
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

/** Pipeline board — list plus the first pipeline's deals (the default view). */
export function warmClientPipelines() {
  void cachedRequest('pipelines:list', () => pipelineApi.list()).then((r) => {
    const first = r?.data?.data?.[0] as { _id?: string } | undefined;
    if (first?._id) void cachedRequest(`pipelines:get:${first._id}`, () => pipelineApi.get(first._id!));
  });
}

/** Contacts page, default filters (page 1, page size 20, no search/filters). */
export function warmClientContacts() {
  void cachedRequest('contacts:list:1:20:::::', () =>
    contactApi.list({ page: 1, search: '', limit: 20 }));
}

/** Templates page, default filter (all statuses, empty search). */
export function warmClientTemplates() {
  void cachedRequest('templates:list:all:', () =>
    templateApi.list({ status: undefined, search: '' }));
}

export const BROADCASTS_INIT_KEY = 'broadcasts:init';

/** Broadcasts page loads six lists in parallel — share the fetcher so warm and page share one cache entry. */
export function broadcastInitFetch() {
  return Promise.allSettled([
    campaignApi.list({ type: 'broadcast' }),
    templateApi.list({ status: 'approved', limit: 500 }),
    segmentApi.list(),
    tagApi.list(),
    pipelineApi.list(),
    dataFieldApi.list(),
  ]);
}

export function warmClientBroadcasts() {
  void cachedRequest(BROADCASTS_INIT_KEY, broadcastInitFetch);
}

/** All-leads page, default (page 1, empty search/source). */
export function warmClientLeads() {
  void cachedRequest('leads:list:1::', () =>
    integrationApi.allLeads({ page: 1, limit: 25, search: '', source: '' }));
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/** Lead dashboard default range ("Last 30 days") — must match the page's preset math. */
export function warmLeadDashboard() {
  const end = new Date(); end.setHours(0, 0, 0, 0);
  const start = new Date(end); start.setDate(start.getDate() - 29);
  const from = dayKey(start), to = dayKey(end);
  void cachedRequest(`crm:dashboard:${from}:${to}`, () => crmApi.dashboard({ from, to }));
}

const NAV_WARMERS: Record<string, () => void> = {
  '/client/dashboard': warmClientDashboard,
  '/client/analytics': warmClientAnalytics,
  '/client/pipelines': warmClientPipelines,
  '/client/contacts': warmClientContacts,
  '/client/templates': warmClientTemplates,
  '/client/broadcasts': warmClientBroadcasts,
  '/client/leads': warmClientLeads,
  '/client/lead-dashboard': warmLeadDashboard,
};

/** Fire-and-forget data warm for a nav href — call on hover/focus before the click lands. */
export function warmNav(href?: string | null) {
  if (!href) return;
  NAV_WARMERS[href.split('?')[0]]?.();
}
