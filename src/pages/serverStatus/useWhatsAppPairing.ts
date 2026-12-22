// src/pages/serverStatus/useWhatsAppPairing.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)
import { useState, useEffect, useCallback, useReducer, useRef } from 'react';
import { authFetch } from '../../utils/authFetch';
import { toCanonicalSimId } from './primaryMasterCard.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import {
  type PairingModalPhase,
  INITIAL_PAIRING_MACHINE_STATE,
  pairingMachineReducer,
  maskPhoneDisplay,
} from '../../features/whatsapp/pairingMachine.fp';
import {
  type PairingTab,
  extractQrFromPairResponse,
  formatCodeForDisplay,
  isAbortError,
} from './pairingModalHelpers.fp';
import type {
  FleetPairApiResponse,
  PairingMode,
  PairingStagePayload,
  UseWhatsAppPairingResult,
} from './useWhatsAppPairing.types';
import { useWhatsAppPairingSocket } from './useWhatsAppPairingSocket';
import { useWhatsAppPairingPolling } from './useWhatsAppPairingPolling';
import { reconcileSimOnClose } from '../../features/whatsapp/fleetSelectors.fp';

export type { PairingMode, UseWhatsAppPairingResult } from './useWhatsAppPairing.types';

const HANDSHAKE_TIMEOUT_MS = 95_000;

export function useWhatsAppPairing(
  account: WhatsAppFleetAccount | null,
  onClose: () => void,
  onPaired?: () => void
): UseWhatsAppPairingResult {
  const [mode, setMode] = useState<PairingMode>('pair');
  const [activeTab, setActiveTab] = useState<PairingTab>('qr');
  const [qrCountdown, setQrCountdown] = useState<number>(20);
  const [stage, setStage] = useState<string | null>(null);
  const [stageMessage, setStageMessage] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [state, dispatch] = useReducer(pairingMachineReducer, INITIAL_PAIRING_MACHINE_STATE);

  const phaseRef = useRef<PairingModalPhase>(state.phase);
  useEffect(() => {
    phaseRef.current = state.phase;
  }, [state.phase]);

  useEffect(() => {
    if (state.phase !== 'RATE_LIMITED' || !state.retryAfterSeconds || state.retryAfterSeconds <= 0)
      return;
    const timer = window.setInterval(() => dispatch({ type: 'TICK_RATE_LIMIT' }), 1000);
    return () => window.clearInterval(timer);
  }, [state.phase, state.retryAfterSeconds]);

  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearHandshakeTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useWhatsAppPairingPolling({
    account,
    phase: state.phase,
    clearHandshakeTimeout,
    dispatch,
    onPaired,
  });

  const abortActiveRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    clearHandshakeTimeout();
    abortActiveRequest();
    const isMaster =
      account?.role === 'PRIMARY_MASTER' || account?.role === 'MASTER' || account?.id === '***0056';
    reconcileSimOnClose(
      account ? (isMaster ? 'sim-0' : toCanonicalSimId(account.id, false)) : null,
      authFetch,
      onPaired
    );
    dispatch({ type: 'RESET' });
    onClose();
  }, [account, clearHandshakeTimeout, abortActiveRequest, onClose, onPaired]);

  const startPairing = useCallback(
    async (tab: PairingTab, targetMode: PairingMode) => {
      if (!account) return;
      clearHandshakeTimeout();
      abortActiveRequest();

      const controller = new AbortController();
      abortRef.current = controller;
      dispatch({ type: 'START_HANDSHAKE' });

      timeoutRef.current = window.setTimeout(() => {
        if (phaseRef.current === 'PREPARING') {
          abortActiveRequest();
          dispatch({
            type: 'FAIL',
            message: 'Handshake timed out after 95s. Please retry.',
          });
        }
      }, HANDSHAKE_TIMEOUT_MS);

      try {
        const isMaster =
          account.role === 'PRIMARY_MASTER' ||
          account.role === 'MASTER' ||
          account.id === '***0056';
        const canonicalId = isMaster ? 'sim-0' : toCanonicalSimId(account.id, false);
        const res = await authFetch(`/api/whatsapp/fleet/${encodeURIComponent(canonicalId)}/pair`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ method: tab, forceFreshPair: targetMode === 'pair' }),
          signal: controller.signal,
        });

        const json = (await res.json().catch(() => null)) as FleetPairApiResponse | null;

        if (
          res.status === 429 ||
          json?.error === 'PairingRateLimitError' ||
          typeof json?.retryAfterSeconds === 'number'
        ) {
          clearHandshakeTimeout();
          dispatch({
            type: 'RATE_LIMITED',
            message:
              json?.message ||
              json?.error ||
              'Rate limited by WhatsApp. Please wait before retrying.',
            retryAfterSeconds: json?.retryAfterSeconds ?? 60,
          });
          return;
        }

        if (!res.ok) {
          throw new Error(json?.message || json?.error || `Pairing failed (HTTP ${res.status})`);
        }

        const rawCode =
          json?.data?.code ?? json?.data?.pairingCode ?? json?.code ?? json?.pairingCode;
        const rawQr = extractQrFromPairResponse(json as Record<string, unknown> | null);
        const resolvedStatus = String(json?.data?.status ?? '').toUpperCase();

        if (resolvedStatus === 'READY' || resolvedStatus === 'CONNECTED') {
          clearHandshakeTimeout();
          dispatch({ type: 'PAIRED' });
          onPaired?.();
          return;
        }

        if (targetMode === 'recover') {
          clearHandshakeTimeout();
          dispatch({
            type: 'FAIL',
            message:
              json?.message ||
              'Saved session could not be recovered. Switch to Pair Device to pair again.',
          });
          return;
        }

        if (tab === 'code' && rawCode) {
          clearHandshakeTimeout();
          dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(rawCode) });
        } else if (tab === 'qr' && rawQr) {
          clearHandshakeTimeout();
          setQrCountdown(20);
          dispatch({ type: 'QR_RECEIVED', qr: rawQr });
        }
      } catch (err) {
        if (!isAbortError(err)) {
          clearHandshakeTimeout();
          dispatch({
            type: 'FAIL',
            message: err instanceof Error ? err.message : 'Pairing request failed',
          });
        }
      }
    },
    [account, abortActiveRequest, clearHandshakeTimeout]
  );

  const applyStageEvent = useCallback(
    (evt: {
      simId?: string;
      sessionId?: string;
      stage?: string;
      progressPct?: number;
      message?: string;
      qrDataUrl?: string | null;
      pairingCode?: string | null;
      retryAfterSeconds?: number | null;
      error?: string | null;
    }) => {
      if (!evt?.stage) return;
      setStage(evt.stage);
      if (typeof evt.progressPct === 'number') setProgressPct(evt.progressPct);
      if (evt.message) setStageMessage(evt.message);

      if (typeof evt.retryAfterSeconds === 'number' && evt.retryAfterSeconds > 0) {
        clearHandshakeTimeout();
        dispatch({
          type: 'RATE_LIMITED',
          message:
            evt.error || evt.message || `Rate limited. Retry after ${evt.retryAfterSeconds}s`,
          retryAfterSeconds: evt.retryAfterSeconds,
        });
        return;
      }

      if (evt.stage === 'CONNECTED' || evt.stage === 'READY') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
      } else if (evt.stage === 'AUTHENTICATED_SYNCING') {
        setStageMessage(evt.message || 'Linking device & syncing session...');
        dispatch({ type: 'START_HANDSHAKE' });
      } else if (evt.stage === 'CODE_READY' && evt.pairingCode) {
        clearHandshakeTimeout();
        dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(evt.pairingCode) });
      } else if ((evt.stage === 'QR_READY' || evt.stage === 'QR_FALLBACK') && evt.qrDataUrl) {
        clearHandshakeTimeout();
        setQrCountdown(20);
        dispatch({ type: 'QR_RECEIVED', qr: evt.qrDataUrl });
      } else if (evt.stage === 'ERROR') {
        clearHandshakeTimeout();
        dispatch({ type: 'FAIL', message: evt.error || evt.message || 'Pairing failed' });
      }
    },
    [clearHandshakeTimeout, onPaired]
  );

  // Trigger pairing or hydrate existing job when modal opens or tab switches
  useEffect(() => {
    if (!account) {
      clearHandshakeTimeout();
      abortActiveRequest();
      dispatch({ type: 'RESET' });
      setStage(null);
      setStageMessage(null);
      setProgressPct(0);
      return;
    }

    let cancelled = false;
    const initOrHydrate = async () => {
      const canonicalId = toCanonicalSimId(account.id, account.role === 'PRIMARY_MASTER');
      try {
        const res = await authFetch(
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalId)}/pairing-status`
        );
        if (!cancelled && res.ok) {
          const statusJson = await res.json().catch(() => null);
          if (statusJson?.stage) {
            applyStageEvent(statusJson.stage);
          }
          const st = String(
            statusJson?.stage?.stage ?? statusJson?.result?.status ?? ''
          ).toUpperCase();
          if (
            statusJson?.inProgress ||
            st === 'CODE_READY' ||
            st === 'QR_READY' ||
            st === 'CONNECTED' ||
            st === 'READY' ||
            (typeof statusJson?.stage?.retryAfterSeconds === 'number' &&
              statusJson.stage.retryAfterSeconds > 0)
          ) {
            if (statusJson?.inProgress && phaseRef.current === 'IDLE') {
              dispatch({ type: 'START_HANDSHAKE' });
            }
            return;
          }
        }
      } catch {
        // Fallback to POST /pair if status check fails
      }
      if (!cancelled) {
        void startPairing(activeTab, mode);
      }
    };

    void initOrHydrate();
    return () => {
      cancelled = true;
      clearHandshakeTimeout();
      abortActiveRequest();
    };
  }, [
    account,
    activeTab,
    mode,
    startPairing,
    applyStageEvent,
    clearHandshakeTimeout,
    abortActiveRequest,
  ]);

  useWhatsAppPairingSocket({
    account,
    clearHandshakeTimeout,
    dispatch,
    setQrCountdown,
    applyStageEvent,
    onPaired: onPaired,
  });

  useEffect(() => {
    if (state.phase !== 'QR_READY' || !state.qr) return;
    const timer = window.setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.phase, state.qr]);

  useEffect(() => {
    if (state.phase !== 'PAIRED') return;
    const closeTimer = window.setTimeout(() => handleClose(), 1500);
    return () => window.clearTimeout(closeTimer);
  }, [state.phase, handleClose]);

  const retry = useCallback(
    () => void startPairing(activeTab, mode),
    [startPairing, activeTab, mode]
  );

  return {
    phase: state.phase,
    mode,
    setMode,
    activeTab,
    setActiveTab,
    code: state.code,
    qrDataUrl: state.qr,
    qrCountdown,
    error: state.error,
    retryAfterSeconds: state.retryAfterSeconds,
    stage,
    stageMessage,
    progressPct,
    maskedPhone: maskPhoneDisplay(account?.phone ?? ''),
    retry,
    handleClose,
  };
}
