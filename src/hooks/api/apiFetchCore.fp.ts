/**
 * @file apiFetchCore.fp.ts
 * @description Core fetch executor with timeout guard, FormData/Blob support, 401 single-refresh, and retry loop.
 */

import { buildUrlWithParams } from './apiCacheKey.fp';
import { normalizeApiError } from './apiPrivacy.fp';
import {
  computeBackoffDelayMs,
  DEFAULT_MAX_RETRIES,
  isRetryableStatus,
  parseRetryAfterMs,
  sleepWithAbort,
} from './apiRetryPolicy.fp';
import type { HttpMethod, ResponseType } from './apiTypes.types';

export const DEFAULT_TIMEOUT_MS = 15_000;

export interface ExecuteFetchConfig<T> {
  readonly url: string;
  readonly method: HttpMethod;
  readonly params?: Record<string, string | number | boolean | null | undefined>;
  readonly body?: unknown;
  readonly headers?: Record<string, string>;
  readonly timeoutMs?: number;
  readonly maxRetries?: number;
  readonly idempotencyKey?: string | boolean;
  readonly responseType?: ResponseType;
  readonly validate?: (raw: unknown) => T;
  readonly signal?: AbortSignal;
  readonly onUnauthorized?: () => Promise<boolean> | void;
}

export function shallowEqualJson(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (typeof a !== 'object') return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildRequestInit<T>(config: ExecuteFetchConfig<T>, signal: AbortSignal): RequestInit {
  const headers: Record<string, string> = { ...(config.headers ?? {}) };
  const isFormData = typeof FormData !== 'undefined' && config.body instanceof FormData;

  if (!isFormData && config.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (config.method !== 'GET' && config.idempotencyKey) {
    headers['X-Idempotency-Key'] =
      typeof config.idempotencyKey === 'string' ? config.idempotencyKey : generateIdempotencyKey();
  }

  return {
    method: config.method,
    credentials: 'include',
    headers,
    signal,
    body:
      config.body === undefined
        ? undefined
        : isFormData
          ? (config.body as FormData)
          : JSON.stringify(config.body),
  };
}

async function parseResponse<T>(
  res: Response,
  responseType: ResponseType,
  validate?: (raw: unknown) => T
): Promise<T> {
  if (responseType === 'blob') {
    return (await res.blob()) as unknown as T;
  }
  if (responseType === 'text') {
    return (await res.text()) as unknown as T;
  }

  const contentType = res.headers.get('content-type') ?? '';
  const text = await res.text();
  if (!text) return undefined as unknown as T;

  if (contentType.includes('text/html') || text.trimStart().startsWith('<!DOCTYPE')) {
    throw normalizeApiError(
      new Error('Expected JSON but received HTML'),
      res.status,
      undefined,
      false
    );
  }

  const parsed: unknown = JSON.parse(text);
  return validate ? validate(parsed) : (parsed as T);
}

export async function executeApiFetch<T>(config: ExecuteFetchConfig<T>): Promise<T> {
  const fullUrl = buildUrlWithParams(config.url, config.params);
  const maxRetries = config.maxRetries ?? DEFAULT_MAX_RETRIES;
  const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const responseType = config.responseType ?? 'json';
  let unauthorizedRetried = false;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const timeoutSignal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(timeoutMs)
        : undefined;

    const combinedSignal =
      config.signal && timeoutSignal && typeof AbortSignal.any === 'function'
        ? AbortSignal.any([config.signal, timeoutSignal])
        : (config.signal ?? timeoutSignal);

    try {
      const res = await fetch(fullUrl, buildRequestInit(config, combinedSignal as AbortSignal));

      if (res.status === 401 && !unauthorizedRetried && config.onUnauthorized) {
        unauthorizedRetried = true;
        const refreshed = await config.onUnauthorized();
        if (refreshed) continue;
      }

      if (!res.ok) {
        const retryable = isRetryableStatus(res.status);
        const traceId = res.headers.get('x-trace-id') ?? undefined;
        if (retryable && attempt < maxRetries) {
          const retryAfterMs = parseRetryAfterMs(res.headers.get('retry-after'));
          const delay = retryAfterMs ?? computeBackoffDelayMs(attempt);
          await sleepWithAbort(delay, config.signal);
          continue;
        }
        throw normalizeApiError(new Error(`HTTP ${res.status}`), res.status, traceId, retryable);
      }

      return await parseResponse<T>(res, responseType, config.validate);
    } catch (err) {
      if (config.signal?.aborted) {
        throw normalizeApiError(err, 0, undefined, false);
      }
      const normalized = normalizeApiError(err, 0, undefined, true);
      if (normalized.retryable && attempt < maxRetries && normalized.code !== 'ABORTED') {
        await sleepWithAbort(computeBackoffDelayMs(attempt), config.signal);
        continue;
      }
      throw normalized;
    }
  }

  throw normalizeApiError(new Error('Max retries exceeded'), 0, undefined, false);
}
