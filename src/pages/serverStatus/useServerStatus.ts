import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getApiUrl } from '../../config/constants';
import { API_ENDPOINTS } from '../../../shared/contracts/ports.constants';
import { buildApiEndpointUrl, resolveApiBaseUrl } from '../../../shared/contracts/networkConfig.fp';
import { computeBackoffDelayMs } from '../../hooks/backendResilience.fp';
import type { AegisHealthSnapshot, TelemetryLogEntry } from './serverStatus.fp';

const NORMAL_POLL_MS = 15_000;

export function useServerStatus() {
  const [snapshot, setSnapshot] = useState<AegisHealthSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [logs, setLogs] = useState<TelemetryLogEntry[]>([]);
  const failureCountRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const fetchTelemetry = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
      failureCountRef.current = 0;
    }
    const t0 = performance.now();
    try {
      const healthUrl = buildApiEndpointUrl(
        API_ENDPOINTS.health,
        resolveApiBaseUrl(import.meta.env.VITE_API_URL)
      );
      const res = await fetch(healthUrl, {
        credentials: 'include',
        cache: 'no-store',
      });
      setApiLatencyMs(Math.round(performance.now() - t0));
      if (!res.ok) {
        if (res.status === 503 && failureCountRef.current < 2) {
          failureCountRef.current += 1;
          return;
        }
        throw new Error(`Telemetry request failed (${res.status})`);
      }
      const data = (await res.json()) as AegisHealthSnapshot;
      setSnapshot(data);
      setError(null);
      failureCountRef.current = 0;
    } catch (err) {
      failureCountRef.current += 1;
      setApiLatencyMs(null);
      setError(
        prev => prev ?? (err instanceof Error ? err.message : 'Unable to reach White Caves Server')
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const scheduleNext = () => {
      if (!active) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      const delay =
        failureCountRef.current === 0
          ? NORMAL_POLL_MS
          : computeBackoffDelayMs(failureCountRef.current - 1);
      timerRef.current = window.setTimeout(() => {
        void runPoll();
      }, delay);
    };

    const runPoll = async () => {
      await fetchTelemetry(false);
      scheduleNext();
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        return;
      }
      void runPoll();
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleVisibilityOrFocus);

    void runPoll();

    return () => {
      active = false;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleVisibilityOrFocus);
    };
  }, [fetchTelemetry]);

  useEffect(() => {
    const apiBase = getApiUrl('').replace(/\/api\/?$/, '');
    const socket = io(`${apiBase}/telemetry`, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('telemetry:history', (history: TelemetryLogEntry[]) => {
      if (Array.isArray(history)) {
        setLogs(history.slice(-100));
      }
    });
    socket.on('telemetry:log', (entry: TelemetryLogEntry) => {
      if (!entry) return;
      setLogs(prev => [...prev.slice(-99), entry]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  return {
    snapshot,
    loading,
    refreshing,
    error,
    apiLatencyMs,
    socketConnected,
    logs,
    fetchTelemetry,
    clearLogs,
  };
}
