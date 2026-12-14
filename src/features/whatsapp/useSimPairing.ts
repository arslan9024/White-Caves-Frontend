// src/features/whatsapp/useSimPairing.ts (< 350 lines | AEG-042)
import { useState, useEffect, useCallback } from 'react';
import { computeRemainingCooldown } from './pairingUi.fp';

export interface SimPairingState {
  readonly pairingCode: string | null;
  readonly expiresAtIso: string | null;
  readonly remainingSeconds: number;
  readonly retryAfterSeconds: number;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly isUnderReview: boolean;
}

export function useSimPairing(simId: string) {
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [expiresAtIso, setExpiresAtIso] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnderReview, setIsUnderReview] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSeconds(computeRemainingCooldown(expiresAtIso));
      setRetryAfterSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAtIso]);

  const requestPairingCode = useCallback(
    async (forceFreshPair = false) => {
      setIsLoading(true);
      setError(null);
      setIsUnderReview(false);
      try {
        const res = await fetch(`/api/whatsapp/fleet/${encodeURIComponent(simId)}/pair`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ forceFreshPair }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          pairingCode?: string;
          expiresAt?: string;
          error?: string;
          retryAfterSeconds?: number;
        };
        if (res.status === 409) {
          setIsUnderReview(true);
          setError(data.error ?? 'SIM is UNDER_REVIEW');
          return;
        }
        if (res.status === 429) {
          setRetryAfterSeconds(data.retryAfterSeconds ?? 60);
          setError(data.error ?? 'Rate limited');
          return;
        }
        if (!res.ok || !data.ok) {
          setError(data.error ?? `HTTP_${res.status}`);
          return;
        }
        setPairingCode(data.pairingCode ?? null);
        setExpiresAtIso(data.expiresAt ?? null);
        setRemainingSeconds(computeRemainingCooldown(data.expiresAt ?? null));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'PAIRING_REQUEST_FAILED');
      } finally {
        setIsLoading(false);
      }
    },
    [simId]
  );

  return {
    pairingCode,
    expiresAtIso,
    remainingSeconds,
    retryAfterSeconds,
    isLoading,
    error,
    isUnderReview,
    requestPairingCode,
  };
}
