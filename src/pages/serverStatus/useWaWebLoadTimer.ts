// src/pages/serverStatus/useWaWebLoadTimer.ts (< 350 lines | AEG-042, AEG-046)
import { useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../utils/authFetch';
import { toCanonicalSimId } from './primaryMasterCard.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

export const resolveCanonicalPairingSimId = (acc: WhatsAppFleetAccount): string =>
  acc.role === 'PRIMARY_MASTER' || acc.role === 'MASTER' || acc.id === '***0056'
    ? 'sim-0'
    : toCanonicalSimId(acc.id, false);

export function useWaWebLoadTimer(
  stage: string | null,
  stageMessage: string | null
): string | null {
  const [elapsedSec, setElapsedSec] = useState(0);
  const isWaWebStage = stage === 'LOADING_WA_WEB' || stage === 'LOAD_WA_WEB';

  useEffect(() => {
    if (!isWaWebStage) {
      setElapsedSec(0);
      return;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isWaWebStage]);

  if (!isWaWebStage) return stageMessage;
  const base = stageMessage ?? 'Loading WhatsApp Web...';
  return elapsedSec > 0 ? `${base} (${elapsedSec}s)` : base;
}

export function usePurgeCacheAndRetry(
  canonicalId: string | null,
  retry: () => void
): () => Promise<void> {
  return useCallback(async () => {
    if (canonicalId) {
      await authFetch(`/api/whatsapp/fleet/${encodeURIComponent(canonicalId)}/purge-cache`, {
        method: 'POST',
      }).catch(() => undefined);
    }
    retry();
  }, [canonicalId, retry]);
}

export function useRateLimitTicker(
  phase: string,
  retryAfterSeconds: number | null,
  onTick: () => void
): void {
  useEffect(() => {
    if (phase !== 'RATE_LIMITED' || !retryAfterSeconds || retryAfterSeconds <= 0) return;
    const timer = window.setInterval(onTick, 1000);
    return () => window.clearInterval(timer);
  }, [phase, retryAfterSeconds, onTick]);
}
