import NodeCache from 'node-cache';
import {
  SIMPLE_CACHE_CHECK_PERIOD_SECONDS,
  SIMPLE_CACHE_TTL_SECONDS,
} from './simpleCache.constants';

// Simple in‑memory cache with a default TTL of 5 minutes
export const cache = new NodeCache({
  stdTTL: SIMPLE_CACHE_TTL_SECONDS,
  checkperiod: SIMPLE_CACHE_CHECK_PERIOD_SECONDS,
});

/**
 * Helper to get a cached value or compute & store it.
 * @param key Cache key
 * @param ttl Optional TTL (seconds)
 * @param fn Function that returns a promise of the value
 */
export async function getOrSet<T>(key: string, fn: () => Promise<T>, ttl?: number): Promise<T> {
  const cached = cache.get(key) as T | undefined;
  if (cached !== undefined) return cached;
  const result = await fn();
  cache.set(key, result, ttl);
  return result;
}
