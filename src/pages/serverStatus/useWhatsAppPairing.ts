// src/pages/serverStatus/useWhatsAppPairing.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)
import { useState, useEffect, useCallback, useReducer, useRef } from 'react';
import { authFetch } from '../../utils/authFetch';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import {
  type PairingModalPhase,
  INITIAL_PAIRING_MACHINE_STATE,
  pairingMachineReducer,
  maskPhoneDisplay,
} from '../../features/whatsapp/pairingMachine.fp';
import {
  HANDSHAKE_TIMEOUT_MS,
  QR_COUNTDOWN_SECONDS,
  PAIRED_AUTO_CLOSE_MS,
  resolvePairApiResponse,
  shouldSkipInitPairing,
} from './useWhatsAppPairing.fp';
import { resolvePairingStageLiveStatus } from './pairingLifecycleSwitch.fp';
import { type PairingTab, formatCodeForDisplay, isAbortError } from './pairingModalHelpers.fp';
import type {
  FleetPairApiResponse,
  PairingMode,
  PairingStagePayload,
  UseWhatsAppPairingResult,
} from './useWhatsAppPairing.types';
import { useWhatsAppPairingSocket } from './useWhatsAppPairingSocket';
import { useWhatsAppPairingPolling } from './useWhatsAppPairingPolling';
import {
  useWaWebLoadTimer,
  usePurgeCacheAndRetry,
  useRateLimitTicker,
  resolveCanonicalPairingSimId as resolveCanonicalSimId,
} from './useWaWebLoadTimer';
import { reconcileSimOnClose } from '../../features/whatsapp/fleetSelectors.fp';

export type { PairingMode, UseWhatsAppPairingResult } from './useWhatsAppPairing.types';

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
  useRateLimitTicker(state.phase, state.retryAfterSeconds, () =>
    dispatch({ type: 'TICK_RATE_LIMIT' })
  );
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
    reconcileSimOnClose(account ? resolveCanonicalSimId(account) : null, authFetch, onPaired);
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
        const canonicalId = resolveCanonicalSimId(account);
        const res = await authFetch(`/api/whatsapp/fleet/${encodeURIComponent(canonicalId)}/pair`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            method: tab,
            phone: account.phone,
            forceFreshPair: targetMode === 'pair',
          }),
          signal: controller.signal,
        });

        const json = (await res.json().catch(() => null)) as FleetPairApiResponse | null;
        const resolution = resolvePairApiResponse(res.status, res.ok, json, tab, targetMode);

        switch (resolution.kind) {
          case 'RATE_LIMITED':
            clearHandshakeTimeout();
            dispatch({
              type: 'RATE_LIMITED',
              message: resolution.message,
              retryAfterSeconds: resolution.retryAfterSeconds,
            });
            return;
          case 'PAIRED':
            clearHandshakeTimeout();
            dispatch({ type: 'PAIRED' });
            onPaired?.();
            return;
          case 'FAIL':
            clearHandshakeTimeout();
            dispatch({ type: 'FAIL', message: resolution.message });
            return;
          case 'CODE_RECEIVED':
            clearHandshakeTimeout();
            dispatch({ type: 'CODE_RECEIVED', code: resolution.code });
            return;
          case 'QR_RECEIVED':
            clearHandshakeTimeout();
            setQrCountdown(QR_COUNTDOWN_SECONDS);
            dispatch({ type: 'QR_RECEIVED', qr: resolution.qr });
            return;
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
    (evt: PairingStagePayload) => {
      if (!evt?.stage) return;
      const stageMeta = resolvePairingStageLiveStatus(evt.stage);
      setStage(evt.stage);
      setProgressPct(typeof evt.progressPct === 'number' ? evt.progressPct : stageMeta.progressPct);
      setStageMessage(evt.message || stageMeta.liveStatus);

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

      switch (evt.stage) {
        case 'CONNECTED':
        case 'READY':
          clearHandshakeTimeout();
          dispatch({ type: 'PAIRED' });
          onPaired?.();
          break;
        case 'AUTHENTICATED_SYNCING':
          setStageMessage(evt.message || 'Linking device & syncing session...');
          dispatch({ type: 'START_HANDSHAKE' });
          break;
        case 'CODE_READY':
          if (evt.pairingCode) {
            clearHandshakeTimeout();
            dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(evt.pairingCode) });
          }
          break;
        case 'QR_READY':
        case 'QR_FALLBACK':
          if (evt.qrDataUrl) {
            clearHandshakeTimeout();
            setQrCountdown(QR_COUNTDOWN_SECONDS);
            dispatch({ type: 'QR_RECEIVED', qr: evt.qrDataUrl });
          }
          break;
        case 'ERROR':
          clearHandshakeTimeout();
          dispatch({ type: 'FAIL', message: evt.error || evt.message || 'Pairing failed' });
          break;
      }
    },
    [clearHandshakeTimeout, onPaired]
  );

  const accountId = account?.id ?? null;
  useEffect(() => {
    if (!accountId || !account) {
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
      const canonicalId = resolveCanonicalSimId(account);
      try {
        const res = await authFetch(
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalId)}/pairing-status`
        );
        if (!cancelled && res.ok) {
          const statusJson = await res.json().catch(() => null);
          if (statusJson?.stage) {
            applyStageEvent(statusJson.stage);
          }
          if (shouldSkipInitPairing(statusJson)) {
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
    accountId,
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
    const closeTimer = window.setTimeout(() => handleClose(), PAIRED_AUTO_CLOSE_MS);
    return () => window.clearTimeout(closeTimer);
  }, [state.phase, handleClose]);

  const liveStageMessage = useWaWebLoadTimer(stage, stageMessage);

  const retry = useCallback(
    () => void startPairing(activeTab, mode),
    [startPairing, activeTab, mode]
  );

  const purgeCacheAndRetry = usePurgeCacheAndRetry(
    account ? resolveCanonicalSimId(account) : null,
    retry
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
    stageMessage: liveStageMessage,
    progressPct,
    maskedPhone: maskPhoneDisplay(account?.phone ?? ''),
    retry,
    purgeCacheAndRetry,
    handleClose,
  };
}
