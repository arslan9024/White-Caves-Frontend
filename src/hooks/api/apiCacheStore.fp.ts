/**
 * @file apiCacheStore.fp.ts
 * @description Bounded in-memory LRU + TTL cache store with tag and prefix invalidation.
 */

export const DEFAULT_STALE_TIME_MS = 30_000;
export const DEFAULT_GC_TIME_MS = 300_000;
export const DEFAULT_MAX_CACHE_ENTRIES = 250;

export interface ApiCacheEntry<T = unknown> {
  readonly data: T;
  readonly timestamp: number;
  readonly staleTime: number;
  readonly gcTime: number;
  readonly tags: readonly string[];
}

const cacheMap = new Map<string, ApiCacheEntry<unknown>>();
const subscribers = new Set<(keyOrTag: string) => void>();

export function subscribeCacheInvalidation(cb: (keyOrTag: string) => void): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}

function notifyInvalidation(keyOrTag: string): void {
  for (const cb of subscribers) {
    cb(keyOrTag);
  }
}

export function isCacheEntryStale(entry: ApiCacheEntry, now = Date.now()): boolean {
  return now - entry.timestamp > entry.staleTime;
}

export function isCacheEntryExpired(entry: ApiCacheEntry, now = Date.now()): boolean {
  return now - entry.timestamp > entry.gcTime;
}

export function getCacheEntry<T>(key: string, now = Date.now()): ApiCacheEntry<T> | undefined {
  const entry = cacheMap.get(key);
  if (!entry) return undefined;

  if (isCacheEntryExpired(entry, now)) {
    cacheMap.delete(key);
    return undefined;
  }

  // Refresh LRU recency
  cacheMap.delete(key);
  cacheMap.set(key, entry);
  return entry as ApiCacheEntry<T>;
}

export function setCacheEntry<T>(
  key: string,
  data: T,
  options?: {
    staleTime?: number;
    gcTime?: number;
    tags?: readonly string[];
    maxEntries?: number;
  },
  now = Date.now()
): ApiCacheEntry<T> {
  const maxEntries = options?.maxEntries ?? DEFAULT_MAX_CACHE_ENTRIES;

  if (cacheMap.has(key)) {
    cacheMap.delete(key);
  } else if (cacheMap.size >= maxEntries) {
    const oldestKey = cacheMap.keys().next().value;
    if (oldestKey !== undefined) {
      cacheMap.delete(oldestKey);
    }
  }

  const entry: ApiCacheEntry<T> = {
    data,
    timestamp: now,
    staleTime: options?.staleTime ?? DEFAULT_STALE_TIME_MS,
    gcTime: options?.gcTime ?? DEFAULT_GC_TIME_MS,
    tags: options?.tags ?? [],
  };

  cacheMap.set(key, entry);
  return entry;
}

export function invalidateApiCache(prefixOrTag?: string): number {
  if (!prefixOrTag) {
    const count = cacheMap.size;
    cacheMap.clear();
    notifyInvalidation('*');
    return count;
  }

  let removed = 0;
  for (const [key, entry] of cacheMap.entries()) {
    const matchesTag = entry.tags.includes(prefixOrTag);
    const matchesPrefix = key.includes(prefixOrTag);
    if (matchesTag || matchesPrefix) {
      cacheMap.delete(key);
      removed += 1;
    }
  }
  notifyInvalidation(prefixOrTag);
  return removed;
}

export function invalidateApiCacheByTags(tags: readonly string[]): number {
  if (tags.length === 0) return 0;
  let total = 0;
  for (const tag of tags) {
    total += invalidateApiCache(tag);
  }
  return total;
}

export function getApiCacheSize(): number {
  return cacheMap.size;
}

export function clearApiCache(): void {
  cacheMap.clear();
}
