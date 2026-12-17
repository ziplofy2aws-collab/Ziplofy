// Persistent local cache for the chat panel (IndexedDB) so conversations and
// messages render instantly — like WhatsApp — while fresh data loads silently
// in the background. Cache is write-through: every network response and socket
// update refreshes it, so the stored copy is never the source of truth, only a
// fast first paint.

const DB_NAME = 'codiic-chat-cache';
const STORE = 'kv';
const MAX_MSGS_PER_CONV = 50;
const MAX_CACHED_CONVS = 40;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

export async function chatCacheGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function chatCacheSet(key: string, value: unknown): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch { /* cache is best-effort */ }
}

export async function chatCacheDelete(key: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch { /* ignore */ }
}

export interface CachedMessages<M = unknown> {
  messages: M[];
  totalPages: number;
  hasOlder: boolean;
  at: number;
}

export function trimMessagesForCache<M>(messages: M[]): M[] {
  return messages.slice(-MAX_MSGS_PER_CONV);
}

// Keeps the per-conversation message cache bounded: drops the oldest entries
// beyond MAX_CACHED_CONVS, ordered by their `at` timestamp.
export async function pruneMessageCache(): Promise<void> {
  try {
    const db = await openDb();
    const keys = await new Promise<IDBValidKey[]>((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAllKeys();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    const msgKeys = keys.filter((k): k is string => typeof k === 'string' && k.startsWith('msgs:'));
    if (msgKeys.length <= MAX_CACHED_CONVS) return;
    const entries = await Promise.all(
      msgKeys.map(async (k) => ({ k, at: (await chatCacheGet<CachedMessages>(k))?.at || 0 }))
    );
    entries.sort((a, b) => b.at - a.at);
    for (const stale of entries.slice(MAX_CACHED_CONVS)) {
      await chatCacheDelete(stale.k);
    }
  } catch { /* ignore */ }
}
