// src/features/whatsapp/useSimPairing.ts (< 350 lines | AEG-042)
// @public-api (consumed by src/components/WhatsApp/SimPairingModal.tsx)
import { useState, useEffect, useCallback, useReducer } from 'react';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import { computeRemainingCooldown } from './pairingUi.fp';
import {
  INITIAL_PAIRING_STATE,
  transitionPairingState,
} from '../../utils/whatsapp/pairingState.fp';

const HANDSHAKE_TIMEOUT_MS = 15_000;

export function useSimPairing(simId: string, phone: string) {
  const [machine, dispatch] = useReducer(transitionPairingState, INITIAL_PAIRING_STATE);
  const [expiresAtIso, setExpiresAtIso] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isUnderReview, setIsUnderReview] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSeconds(computeRemainingCooldown(expiresAtIso));
      setRetryAfterSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAtIso]);

  const requestPairingCode = useCallback(
    async (forceFreshPair = true, method: 'code' | 'qr' = 'code') => {
      setIsLoading(true);
      setIsUnderReview(false);
      dispatch({ type: 'START_TEARDOWN' });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), HANDSHAKE_TIMEOUT_MS);

      try {
        dispatch({ type: 'START_INITIALIZING' });
        const data = await executeApiFetch<{
          success?: boolean;
          ok?: boolean;
          code?: string | null;
          qr?: string | null;
          pairingCode?: string | null;
          expiresAt?: string | null;
          error?: string;
          retryAfterSeconds?: number;
          data?: { code?: string | null; qr?: string | null; expiresAt?: string | null };
        }>({
          url: `/api/whatsapp/fleet/${encodeURIComponent(simId)}/pair`,
          method: 'POST',
          body: { phone, method, forceFreshPair },
          signal: controller.signal,
          timeoutMs: HANDSHAKE_TIMEOUT_MS,
          maxRetries: 0,
        });

        if (!data?.success && !data?.ok) {
          dispatch({ type: 'HANDSHAKE_ERROR', error: data?.error ?? 'PAIRING_REQUEST_FAILED' });
          return;
        }

        const resolvedCode = data.code ?? data.pairingCode ?? data.data?.code ?? null;
        const resolvedQr = data.qr ?? data.data?.qr ?? null;
        const resolvedExpires = data.expiresAt ?? data.data?.expiresAt ?? null;

        if (resolvedCode) {
          dispatch({ type: 'CODE_RECEIVED', code: resolvedCode });
        } else if (resolvedQr) {
          dispatch({ type: 'QR_RECEIVED', qr: resolvedQr });
        } else {
          dispatch({ type: 'HANDSHAKE_ERROR', error: 'No pairing code or QR returned' });
        }

        setExpiresAtIso(resolvedExpires);
        setRemainingSeconds(computeRemainingCooldown(resolvedExpires));
      } catch (err) {
        const apiErr = err as {
          status?: number;
          code?: string;
          message?: string;
          retryAfterSeconds?: number;
        };
        if (apiErr.status === 409) {
          setIsUnderReview(true);
          dispatch({ type: 'HANDSHAKE_ERROR', error: apiErr.message ?? 'SIM is UNDER_REVIEW' });
          return;
        }
        if (apiErr.status === 429) {
          const retry = apiErr.retryAfterSeconds ?? 60;
          setRetryAfterSeconds(retry);
          dispatch({
            type: 'RATE_LIMITED',
            retryAfterSeconds: retry,
            error: apiErr.message ?? 'Rate limited',
          });
          return;
        }
        const msg =
          apiErr.code === 'ABORTED' || (err instanceof Error && err.name === 'AbortError')
            ? 'Pairing handshake timed out after 15s. Click Retry.'
            : err instanceof Error
              ? err.message
              : 'PAIRING_REQUEST_FAILED';
        dispatch({ type: 'HANDSHAKE_ERROR', error: msg });
      } finally {
        clearTimeout(timeoutId);
        setIsLoading(false);
      }
    },
    [simId, phone]
  );

  // Trigger pairing immediately on open with forceFreshPair: true
  useEffect(() => {
    void requestPairingCode(true, 'code');
  }, [requestPairingCode]);

  return {
    phase: machine.phase,
    pairingCode: machine.code,
    qrCode: machine.qr,
    error: machine.error,
    remainingSeconds,
    retryAfterSeconds,
    isLoading,
    isUnderReview,
    requestPairingCode,
  };
}
