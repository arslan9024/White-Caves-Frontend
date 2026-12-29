import { useCallback, useState } from 'react';

export interface PoolAccountSummary {
  readonly phoneDigits: string;
  readonly maskedE164: string;
  readonly status: string;
  readonly isPaused: boolean;
  readonly consecutiveProbeFailures: number;
  readonly lastSnapshotAtMs: number | null;
}

export interface FleetErrorBanner {
  readonly code: string;
  readonly message: string;
}

const CUSTOM_HUNTERS_STORAGE_KEY = 'customHunters';

/**
 * Manages WhatsApp Fleet state: reconciles localStorage `customHunters` against
 * server `poolAccounts` and preserves active `FALLBACK_PAIRING` error banners.
 */
export function useWhatsAppFleet(fetchFleetFn: () => Promise<PoolAccountSummary[]>) {
  const [poolAccounts, setPoolAccounts] = useState<PoolAccountSummary[]>([]);
  const [errorBanner, setErrorBanner] = useState<FleetErrorBanner | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const reconcileCustomHunters = useCallback((accounts: readonly PoolAccountSummary[]) => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_HUNTERS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Array<{ phoneDigits?: string }>;
      const validIds = new Set(accounts.map(a => a.phoneDigits));
      const reconciled = parsed.filter(item => item.phoneDigits && validIds.has(item.phoneDigits));
      window.localStorage.setItem(CUSTOM_HUNTERS_STORAGE_KEY, JSON.stringify(reconciled));
    } catch {
      // Ignore malformed localStorage
    }
  }, []);

  const refreshFleet = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const accounts = await fetchFleetFn();
      setPoolAccounts(accounts);
      reconcileCustomHunters(accounts);
      setErrorBanner(prev => (prev?.code === 'FALLBACK_PAIRING' ? prev : null));
    } catch (err) {
      setErrorBanner({
        code: 'FLEET_REFRESH_ERROR',
        message: err instanceof Error ? err.message : 'Failed to refresh fleet',
      });
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchFleetFn, reconcileCustomHunters]);

  return {
    poolAccounts,
    errorBanner,
    setErrorBanner,
    isRefreshing,
    refreshFleet,
  };
}
