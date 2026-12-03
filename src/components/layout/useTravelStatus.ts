import { useCallback, useEffect, useState } from 'react';
import { getApiUrl } from '../../config/constants';

export type LindaHealthState = 'Ready' | 'QR' | 'Offline';

export interface TravelStatusState {
  serverOnline: boolean;
  lindaStatus: LindaHealthState;
  campaignsPaused: boolean;
  isTogglingPause: boolean;
  lastCheckedAt: string | null;
  errorMessage: string | null;
  toggleMasterPause: () => Promise<void>;
  refreshNow: () => Promise<void>;
}

interface AegisHealthPayload {
  status?: string;
  ok?: boolean;
  linda?: {
    status?: string;
    ready?: boolean;
    qrPending?: boolean;
    campaignsPaused?: boolean;
  };
  whatsapp?: {
    status?: string;
    ready?: boolean;
    qrPending?: boolean;
  };
  services?: {
    linda?: { status?: string; ready?: boolean; qrPending?: boolean };
  };
  campaignsPaused?: boolean;
}

const POLL_INTERVAL_MS = 30_000;

export function normalizeLindaStatus(payload: AegisHealthPayload): LindaHealthState {
  const lindaObj = payload.linda ?? payload.whatsapp ?? payload.services?.linda;
  if (!lindaObj) return 'Offline';
  if (lindaObj.ready) return 'Ready';
  if (lindaObj.qrPending) return 'QR';

  const raw = (lindaObj.status ?? '').toLowerCase();
  if (['ready', 'connected', 'online', 'authenticated'].includes(raw)) return 'Ready';
  if (['qr', 'qr_pending', 'awaiting_qr', 'scanning', 'initializing'].includes(raw)) return 'QR';
  return 'Offline';
}

export function useTravelStatus(): TravelStatusState {
  const [serverOnline, setServerOnline] = useState(false);
  const [lindaStatus, setLindaStatus] = useState<LindaHealthState>('Offline');
  const [campaignsPaused, setCampaignsPaused] = useState(false);
  const [isTogglingPause, setIsTogglingPause] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchHealth = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(getApiUrl('aegis/health'), {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
        signal,
      });

      if (!response.ok) {
        setServerOnline(false);
        setLindaStatus('Offline');
        setLastCheckedAt(new Date().toISOString());
        return;
      }

      const data = (await response.json()) as AegisHealthPayload;
      setServerOnline(true);
      setLindaStatus(normalizeLindaStatus(data));
      const paused = data.linda?.campaignsPaused ?? data.campaignsPaused;
      if (typeof paused === 'boolean') {
        setCampaignsPaused(paused);
      }
      setErrorMessage(null);
      setLastCheckedAt(new Date().toISOString());
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setServerOnline(false);
      setLindaStatus('Offline');
      setLastCheckedAt(new Date().toISOString());
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchHealth(controller.signal);

    const timer = window.setInterval(() => {
      void fetchHealth();
    }, POLL_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [fetchHealth]);

  const toggleMasterPause = useCallback(async () => {
    if (isTogglingPause) return;
    setIsTogglingPause(true);
    setErrorMessage(null);
    const nextPaused = !campaignsPaused;

    try {
      const response = await fetch(getApiUrl('linda/campaigns/master-pause'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ paused: nextPaused }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json().catch(() => ({}))) as { paused?: boolean };
      setCampaignsPaused(typeof data.paused === 'boolean' ? data.paused : nextPaused);
    } catch {
      setErrorMessage('Pause toggle failed');
    } finally {
      setIsTogglingPause(false);
    }
  }, [campaignsPaused, isTogglingPause]);

  return {
    serverOnline,
    lindaStatus,
    campaignsPaused,
    isTogglingPause,
    lastCheckedAt,
    errorMessage,
    toggleMasterPause,
    refreshNow: () => fetchHealth(),
  };
}
