import { useCallback, useEffect, useRef, useState } from 'react';
import { getApiUrl } from '../config/constants';
import { fetchWithRetry } from '../services/http/fetchWithRetry';
import logger from '../utils/logger';
import { computeBackoffDelayMs, shouldEmitAlert } from './backendResilience.fp';

export type BackendHealthStatus = 'checking' | 'online' | 'degraded' | 'offline';

export interface BackendStatusState {
  status: BackendHealthStatus;
  lastChecked: Date | null;
  lastSyncedAt?: Date | null;
  lastHttpStatus?: number | null;
  endpoint?: string;
  retryNow?: () => void;
}

export interface UseBackendStatusOptions {
  pollIntervalMs?: number;
  requestTimeoutMs?: number;
}

export function useBackendStatus(options?: UseBackendStatusOptions): BackendStatusState {
  const pollIntervalMs = options?.pollIntervalMs ?? 30_000;
  const requestTimeoutMs = options?.requestTimeoutMs ?? 5_000;
  const endpoint = getApiUrl('health');

  const [state, setState] = useState<BackendStatusState>({
    status: 'checking',
    lastChecked: null,
    lastSyncedAt: null,
    lastHttpStatus: null,
    endpoint,
  });

  const failureCountRef = useRef(0);
  const prevStatusRef = useRef<BackendHealthStatus>('checking');
  const triggerCheckRef = useRef<((resetBackoff?: boolean) => void) | null>(null);

  const retryNow = useCallback(() => {
    triggerCheckRef.current?.(true);
  }, []);

  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;
    let nextCheck: ReturnType<typeof setTimeout> | undefined;

    const scheduleNext = (delayMs: number) => {
      if (!active) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      clearTimeout(nextCheck);
      nextCheck = setTimeout(() => {
        void check();
      }, delayMs);
    };

    const check = async (): Promise<void> => {
      if (!active) return;
      clearTimeout(nextCheck);
      controller?.abort();
      controller = new AbortController();
      const timeout = setTimeout(() => controller?.abort(), requestTimeoutMs);

      let status: BackendHealthStatus = 'offline';
      let httpStatus: number | null = null;

      try {
        const response = await fetchWithRetry(
          endpoint,
          { signal: controller.signal, headers: { Accept: 'application/json' }, cache: 'no-store' },
          { retries: 0 }
        );
        httpStatus = response.status;
        const payload: unknown = response.ok ? await response.json() : null;
        const valid =
          typeof payload === 'object' &&
          payload !== null &&
          'status' in payload &&
          (payload.status === 'OK' || payload.status === 'healthy');
        status = response.ok && valid ? 'online' : 'degraded';
      } catch {
        status = 'offline';
      } finally {
        clearTimeout(timeout);
        if (active) {
          const now = new Date();
          const alertKind = shouldEmitAlert(prevStatusRef.current, status);
          if (alertKind === 'outage') {
            logger.warn('useBackendStatus: server unreachable, entering backoff');
          } else if (alertKind === 'recovery') {
            logger.info('useBackendStatus: server connectivity restored');
          }
          prevStatusRef.current = status;

          if (status === 'online') {
            failureCountRef.current = 0;
          } else {
            failureCountRef.current += 1;
          }

          setState(prev => ({
            status,
            lastChecked: now,
            lastSyncedAt: status === 'online' ? now : (prev.lastSyncedAt ?? null),
            lastHttpStatus: httpStatus,
            endpoint,
          }));

          const nextDelay =
            status === 'online'
              ? pollIntervalMs
              : computeBackoffDelayMs(failureCountRef.current - 1);
          scheduleNext(nextDelay);
        }
      }
    };

    triggerCheckRef.current = (resetBackoff = false) => {
      if (resetBackoff) failureCountRef.current = 0;
      void check();
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        clearTimeout(nextCheck);
        return;
      }
      void check();
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleVisibilityOrFocus);
      window.addEventListener('online', handleVisibilityOrFocus);
    }

    void check();

    return () => {
      active = false;
      triggerCheckRef.current = null;
      clearTimeout(nextCheck);
      controller?.abort();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleVisibilityOrFocus);
        window.removeEventListener('online', handleVisibilityOrFocus);
      }
    };
  }, [endpoint, pollIntervalMs, requestTimeoutMs]);

  return { ...state, retryNow };
}
