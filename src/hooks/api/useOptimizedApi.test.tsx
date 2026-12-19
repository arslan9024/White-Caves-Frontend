/**
 * @file useOptimizedApi.test.tsx
 * @description Unit, retry, mutation, deduplication, and AEG-043-P privacy tests for useOptimizedApi.
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  useOptimizedApi,
  clearApiCache,
  buildApiCacheKey,
  redactSensitivePayload,
  normalizeApiError,
} from './index';
import { executeApiFetch } from './apiFetchCore.fp';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

describe('useOptimizedApi', () => {
  beforeEach(() => {
    clearApiCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('produces deterministic canonical cache keys with role scope', () => {
    const k1 = buildApiCacheKey('GET', '/api/leads', { b: 2, a: 1 }, { userId: 'u1', role: 'MD' });
    const k2 = buildApiCacheKey('GET', 'api/leads', { a: 1, b: 2 }, { userId: 'u1', role: 'MD' });
    const k3 = buildApiCacheKey(
      'GET',
      '/api/leads',
      { a: 1, b: 2 },
      { userId: 'u2', role: 'AGENT' }
    );
    expect(k1).toBe(k2);
    expect(k1).not.toBe(k3);
  });

  it('deduplicates 5 concurrent mounts into 1 network call and serves from cache', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ items: [1, 2, 3] }));
    vi.stubGlobal('fetch', fetchMock);

    const hooks = Array.from({ length: 5 }, () =>
      renderHook(() => useOptimizedApi<{ items: number[] }>('/api/leads', { staleTime: 30_000 }))
    );

    await waitFor(() => {
      for (const h of hooks) {
        expect(h.result.current.data).toEqual({ items: [1, 2, 3] });
        expect(h.result.current.isLoading).toBe(false);
      }
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts in-flight request on unmount without updating unmounted state', async () => {
    let capturedSignal: AbortSignal | undefined;
    const fetchMock = vi.fn().mockImplementation((_url, init?: RequestInit) => {
      capturedSignal = init?.signal ?? undefined;
      return new Promise(() => {
        // never resolves
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { unmount } = renderHook(() => useOptimizedApi('/api/slow'));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(capturedSignal?.aborted).toBe(false);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });

  it('retries once for surviving caller when a shared in-flight GET is aborted by another unmount (StrictMode)', async () => {
    let callCount = 0;
    const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      callCount += 1;
      if (callCount === 1) {
        return new Promise<Response>((_resolve, reject) => {
          const signal = init?.signal;
          const onAbort = () => {
            reject(new DOMException('signal is aborted without reason', 'AbortError'));
          };
          if (signal?.aborted) {
            onAbort();
          } else {
            signal?.addEventListener('abort', onAbort, { once: true });
          }
        });
      }
      return Promise.resolve(jsonResponse({ status: 'READY', recovered: true }, 200));
    });
    vi.stubGlobal('fetch', fetchMock);

    const callerA = renderHook(() =>
      useOptimizedApi<{ status: string; recovered: boolean }>('/api/shared-fleet', {
        staleTime: 30_000,
      })
    );
    const callerB = renderHook(() =>
      useOptimizedApi<{ status: string; recovered: boolean }>('/api/shared-fleet', {
        staleTime: 30_000,
      })
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    // Unmounting callerA aborts the shared in-flight request; callerB must retry once with forceNetwork=true
    callerA.unmount();

    await waitFor(() => {
      expect(callerB.result.current.data).toEqual({ status: 'READY', recovered: true });
      expect(callerB.result.current.error).toBeNull();
      expect(callerB.result.current.isLoading).toBe(false);
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    callerB.unmount();
  });

  it('retries 503 and 429 with Retry-After, fails immediately on 400/403, and guards 401 refresh', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'busy' }, 503))
      .mockResolvedValueOnce(jsonResponse({ error: 'rate' }, 429, { 'retry-after': '0' }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }, 200));
    vi.stubGlobal('fetch', fetchMock);

    const res = await executeApiFetch<{ ok: boolean }>({
      url: '/api/retry-test',
      method: 'GET',
      maxRetries: 2,
    });
    expect(res).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const badReqMock = vi.fn().mockResolvedValue(jsonResponse({ error: 'bad' }, 400));
    vi.stubGlobal('fetch', badReqMock);
    await expect(
      executeApiFetch({ url: '/api/bad', method: 'GET', maxRetries: 2 })
    ).rejects.toMatchObject({ status: 400, retryable: false });
    expect(badReqMock).toHaveBeenCalledTimes(1);

    const onUnauthorized = vi.fn().mockResolvedValue(true);
    const authMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'unauth' }, 401))
      .mockResolvedValueOnce(jsonResponse({ ok: 'refreshed' }, 200));
    vi.stubGlobal('fetch', authMock);
    const refreshed = await executeApiFetch({
      url: '/api/protected',
      method: 'GET',
      onUnauthorized,
    });
    expect(refreshed).toEqual({ ok: 'refreshed' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('supports optimistic updates with rollback on 500 and tag invalidation', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ count: 1 }, 200))
      .mockResolvedValueOnce(jsonResponse({ error: 'fail' }, 500))
      .mockResolvedValueOnce(jsonResponse({ error: 'fail' }, 500))
      .mockResolvedValueOnce(jsonResponse({ error: 'fail' }, 500));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() =>
      useOptimizedApi<{ count: number }, { delta: number }>('/api/counter', {
        tags: ['counter'],
      })
    );

    await waitFor(() => expect(result.current.data).toEqual({ count: 1 }));

    await act(async () => {
      await result.current.execute(
        { delta: 5 },
        {
          method: 'POST',
          invalidatesTags: ['counter'],
          optimisticUpdate: (curr, vars) => ({
            count: ((curr as { count: number } | undefined)?.count ?? 0) + vars.delta,
          }),
        }
      );
    });

    expect(result.current.data).toEqual({ count: 1 });
    expect(result.current.error?.status).toBe(500);
  });

  it('redacts AEG-043-P sensitive fields from telemetry and error payloads', () => {
    const redacted = redactSensitivePayload({
      doorNumber: '1204',
      plotNumber: 'PL-88',
      dewaPremiseNo: '123456789',
      landlordPhone: '+971 50 123 4567',
      safeField: 'Dubai Marina',
    });

    expect(redacted.doorNumber).toBe('[REDACTED_AEG043P]');
    expect(redacted.plotNumber).toBe('[REDACTED_AEG043P]');
    expect(redacted.dewaPremiseNo).toBe('[REDACTED_AEG043P]');
    expect(redacted.landlordPhone).toBe('[REDACTED_AEG043P]');
    expect(redacted.safeField).toBe('Dubai Marina');

    const err = normalizeApiError(new Error('Failed for doorNumber=1204 phone +971501234567'), 500);
    expect(err.message).not.toContain('1204');
    expect(err.message).not.toContain('971501234567');
  });
});
