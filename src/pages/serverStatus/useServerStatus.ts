import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { getApiUrl } from '../../config/constants';
import type { AegisHealthSnapshot, TelemetryLogEntry } from './serverStatus.fp';

export function useServerStatus() {
  const [snapshot, setSnapshot] = useState<AegisHealthSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [logs, setLogs] = useState<TelemetryLogEntry[]>([]);

  const fetchTelemetry = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    const t0 = performance.now();
    try {
      const res = await fetch(getApiUrl('aegis/health'), {
        credentials: 'include',
      });
      setApiLatencyMs(Math.round(performance.now() - t0));
      if (!res.ok) {
        throw new Error(`Telemetry request failed (${res.status})`);
      }
      const data = (await res.json()) as AegisHealthSnapshot;
      setSnapshot(data);
      setError(null);
    } catch (err) {
      setApiLatencyMs(null);
      setError(err instanceof Error ? err.message : 'Unable to reach White Caves Server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTelemetry(false);
    const interval = window.setInterval(() => {
      void fetchTelemetry(false);
    }, 15_000);
    return () => window.clearInterval(interval);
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
