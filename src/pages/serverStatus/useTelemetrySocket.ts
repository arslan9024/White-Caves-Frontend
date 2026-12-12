import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { getApiUrl } from '../../config/constants';
import type { TelemetryLogEntry } from './serverStatus.fp';

export function useTelemetrySocket() {
  const [socketConnected, setSocketConnected] = useState(false);
  const [logs, setLogs] = useState<TelemetryLogEntry[]>([]);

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

  return { socketConnected, logs, clearLogs };
}
