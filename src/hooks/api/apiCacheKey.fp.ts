/**
 * @file apiCacheKey.fp.ts
 * @description Deterministic canonical cache key serializer & relative /api/* URL normalizer.
 */

import type { HttpMethod, UserRoleScope } from './apiTypes.types';

export function normalizeApiUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '/';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function serializeQueryParams(
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  if (!params) return '';
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b));

  if (entries.length === 0) return '';

  const search = new URLSearchParams();
  for (const [k, v] of entries) {
    search.append(k, String(v));
  }
  return search.toString();
}

export function buildUrlWithParams(
  url: string,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  const base = normalizeApiUrl(url);
  const qs = serializeQueryParams(params);
  if (!qs) return base;
  return base.includes('?') ? `${base}&${qs}` : `${base}?${qs}`;
}

export function buildApiCacheKey(
  method: HttpMethod,
  url: string,
  params?: Record<string, string | number | boolean | null | undefined>,
  roleScope?: UserRoleScope
): string {
  const normalizedUrl = normalizeApiUrl(url);
  const qs = serializeQueryParams(params);
  const userId = roleScope?.userId ?? 'anon';
  const role = roleScope?.role ?? 'guest';
  return `${method.toUpperCase()}:${normalizedUrl}${qs ? `?${qs}` : ''}|scope:${userId}:${role}`;
}
