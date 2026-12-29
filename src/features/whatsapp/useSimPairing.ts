// src/features/whatsapp/useSimPairing.ts (< 350 lines | AEG-042)
// @public-api (consumed by src/components/WhatsApp/SimPairingModal.tsx)
import { useState, useEffect, useCallback, useReducer } from 'react';
import { ONE_SECOND_INTERVAL_MS, WHATSAPP_FLEET_API_ROUTES } from './whatsappFleetApi.constants';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import { computeRemainingCooldown } from './pairingUi.fp';
import {
  INITIAL_PAIRING_STATE,
  transitionPairingState,
} from '../../utils/whatsapp/pairingState.fp';

const HANDSHAKE_TIMEOUT_MS = 95_000;
const PAIRING_STATUS_POLL_MS = 3_000;

export function useSimPairing(phoneDigits: string, phone: string) {
  const [machine, dispatch] = useReducer(transitionPairingState, INITIAL_PAIRING_STATE);
  const [expiresAtIso, setExpiresAtIso] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isUnderReview, setIsUnderReview] = useState(false);
  const [isLinked, setIsLinked] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSeconds(computeRemainingCooldown(expiresAtIso));
      setRetryAfterSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, ONE_SECOND_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [expiresAtIso]);

  useEffect(() => {
    if (
      machine.phase !== 'CODE_READY' &&
      machine.phase !== 'QR_READY' &&
      machine.phase !== 'LOGGING_IN'
    ) {
      return;
    }
    let active = true;
    const poll = async () => {
      try {
        const res = await executeApiFetch<{
          status?: string;
          paired?: boolean;
          stage?: string | null;
          stageMessage?: string | null;
          progressPct?: number;
        }>({
          url: WHATSAPP_FLEET_API_ROUTES.simPairingStatus(phoneDigits),
          method: 'GET',
          timeoutMs: 5_000,
          maxRetries: 0,
        });
        if (!active) return;
        const s = res?.status?.toUpperCase();
        if (res?.paired || s === 'ONLINE' || s === 'CONNECTED' || s === 'READY' || s === 'PAIRED') {
          setIsLinked(true);
          dispatch({ type: 'READY' });
        } else if (
          s === 'AUTHENTICATED' ||
          s === 'SYNCING' ||
          s === 'GRACEFUL_SHUTDOWN' ||
          s === 'RECONNECT_VERIFY' ||
          s === 'LOGGING_IN'
        ) {
          dispatch({
            type: 'LOGGING_IN',
            stage: res?.stage ?? s,
            stageMessage: res?.stageMessage ?? null,
            progressPct:
              res?.progressPct ?? (s === 'AUTHENTICATED' ? 60 : s === 'SYNCING' ? 80 : 90),
          });
        }
      } catch (err) {
        console.warn('[useSimPairing] Pairing status poll failed', err);
      }
    };
    const interval = setInterval(poll, PAIRING_STATUS_POLL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [machine.phase, phoneDigits]);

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
          accepted?: boolean;
          inProgress?: boolean;
          retryAfterSeconds?: number;
          data?: { code?: string | null; qr?: string | null; expiresAt?: string | null };
        }>({
          url: WHATSAPP_FLEET_API_ROUTES.fleetPair(phoneDigits),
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
        } else if (!data.accepted && !data.inProgress) {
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
            ? 'Pairing handshake timed out after 95s. Click Retry.'
            : err instanceof Error
              ? err.message
              : 'PAIRING_REQUEST_FAILED';
        dispatch({ type: 'HANDSHAKE_ERROR', error: msg });
      } finally {
        clearTimeout(timeoutId);
        setIsLoading(false);
      }
    },
    [phoneDigits, phone]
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
    stage: machine.stage,
    stageMessage: machine.stageMessage,
    progressPct: machine.progressPct,
    remainingSeconds,
    retryAfterSeconds,
    isLoading,
    isUnderReview,
    isLinked,
    requestPairingCode,
  };
}
