import { useCallback, useState } from 'react';
import { API_ENDPOINTS } from '../../../shared/contracts/ports.constants';
import { useOptimizedApi } from '../../hooks/api';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import { useTelemetrySocket } from './useTelemetrySocket';

const NORMAL_POLL_MS = 15_000;

export function useServerStatus() {
  const { socketConnected, logs, clearLogs } = useTelemetrySocket();
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);

  const { data, error, isLoading, isFetching, refetch } = useOptimizedApi<AegisHealthSnapshot>(
    API_ENDPOINTS.health,
    {
      staleTime: 10_000,
      pollIntervalMs: NORMAL_POLL_MS,
      revalidateOnFocus: true,
      keepPreviousData: true,
      tags: ['server-status'],
      onError: () => setApiLatencyMs(null),
    }
  );

  const refresh = useCallback(
    async (_isManual?: boolean) => {
      const t0 = performance.now();
      const result = await refetch();
      if (result !== undefined) {
        setApiLatencyMs(Math.round(performance.now() - t0));
      }
    },
    [refetch]
  );

  return {
    snapshot: data ?? null,
    loading: isLoading,
    refreshing: isFetching && !isLoading,
    error: error?.message ?? null,
    apiLatencyMs,
    socketConnected,
    logs,
    clearLogs,
    refresh,
    fetchTelemetry: refresh,
  };
}
