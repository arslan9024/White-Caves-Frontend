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
  QR_TICK_INTERVAL_MS,
  PAIRED_AUTO_CLOSE_MS,
  resolvePairApiResponse,
  shouldSkipInitPairing,
  isStaleConnectedStatus,
  resolveStageEvent,
} from './useWhatsAppPairing.fp';
import { resolvePairingStageLiveStatus } from './pairingLifecycleSwitch.fp';
import { type PairingTab, isAbortError } from './pairingModalHelpers.fp';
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
  resolveCanonicalPairingPhoneDigits,
} from './useWaWebLoadTimer';
import { reconcileSimOnClose } from '../../features/whatsapp/fleetSelectors.fp';

export type { PairingMode, UseWhatsAppPairingResult } from './useWhatsAppPairing.types';

export function useWhatsAppPairing(
  account: WhatsAppFleetAccount | null,
  onClose: () => void,
  onPaired?: () => void,
  autoStart = true
): UseWhatsAppPairingResult {
  const [mode, setMode] = useState<PairingMode>('pair');
  const [activeTab, setActiveTab] = useState<PairingTab>('qr');
  const [qrCountdown, setQrCountdown] = useState<number>(QR_COUNTDOWN_SECONDS);
  const [stageInfo, setStageInfo] = useState({
    stage: null as string | null,
    message: null as string | null,
    progressPct: 0,
  });
  const [state, dispatch] = useReducer(pairingMachineReducer, INITIAL_PAIRING_MACHINE_STATE);

  const phaseRef = useRef<PairingModalPhase>(state.phase);
  const onPairedRef = useRef(onPaired);
  const accountRef = useRef(account);
  useEffect(() => {
    phaseRef.current = state.phase;
    onPairedRef.current = onPaired;
    accountRef.current = account;
  }, [state.phase, onPaired, account]);
  useRateLimitTicker(state.phase, state.retryAfterSeconds, () =>
    dispatch({ type: 'TICK_RATE_LIMIT' })
  );
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearHandshakeTimeout = useCallback(() => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  }, []);

  const handlePollingStageUpdate = useCallback(
    (stage: string, message: string, progressPct: number) =>
      setStageInfo({ stage, message, progressPct }),
    []
  );
  const notifyPairedOnce = useCallback(() => {
    if (phaseRef.current !== 'PAIRED') onPairedRef.current?.();
  }, []);

  useWhatsAppPairingPolling({
    account,
    phase: state.phase,
    clearHandshakeTimeout,
    dispatch,
    onPaired: notifyPairedOnce,
    onStageUpdate: handlePollingStageUpdate,
  });

  const abortActiveRequest = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const handleClose = useCallback(() => {
    clearHandshakeTimeout();
    abortActiveRequest();
    reconcileSimOnClose(
      account ? resolveCanonicalPairingPhoneDigits(account) : null,
      authFetch,
      onPairedRef.current
    );
    dispatch({ type: 'RESET' });
    onClose();
  }, [account, clearHandshakeTimeout, abortActiveRequest, onClose]);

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
            message: `Handshake timed out after ${Math.round(HANDSHAKE_TIMEOUT_MS / 1000)}s. Please retry.`,
          });
        }
      }, HANDSHAKE_TIMEOUT_MS);

      try {
        const canonicalPhoneDigits = resolveCanonicalPairingPhoneDigits(account);
        const res = await authFetch(
          `/api/whatsapp/fleet/${encodeURIComponent(canonicalPhoneDigits)}/pair`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              method: tab,
              phone: account.phone,
              forceFreshPair: targetMode === 'pair',
            }),
            signal: controller.signal,
          }
        );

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
            onPairedRef.current?.();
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
      const resolution = resolveStageEvent(evt);
      setStageInfo({
        stage: evt.stage,
        progressPct: typeof evt.progressPct === 'number' ? evt.progressPct : stageMeta.progressPct,
        message:
          resolution.kind === 'SYNCING' ? resolution.message : evt.message || stageMeta.liveStatus,
      });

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
          onPairedRef.current?.();
          return;
        case 'SYNCING':
          dispatch({ type: 'START_HANDSHAKE' });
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
        case 'FAIL':
          clearHandshakeTimeout();
          dispatch({ type: 'FAIL', message: resolution.message });
          return;
        case 'NONE':
          return;
      }
    },
    [clearHandshakeTimeout]
  );

  const accountId = account?.id ?? null;
  useEffect(() => {
    const currentAccount = accountRef.current;
    if (!accountId || !currentAccount) {
      clearHandshakeTimeout();
      abortActiveRequest();
      dispatch({ type: 'RESET' });
      setStageInfo({ stage: null, message: null, progressPct: 0 });
      return;
    }

    let cancelled = false;
    const initOrHydrate = async () => {
      const canonicalPhoneDigits = resolveCanonicalPairingPhoneDigits(currentAccount);
      try {
        const res = await authFetch(
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalPhoneDigits)}/pairing-status`
        );
        if (!cancelled && res.ok) {
          const statusJson = await res.json().catch(() => null);
          const staleConnected = isStaleConnectedStatus(
            currentAccount.status,
            statusJson?.stage?.stage
          );

          if (statusJson?.stage && !staleConnected) {
            applyStageEvent(statusJson.stage);
          }
          if (!staleConnected && shouldSkipInitPairing(statusJson)) {
            if (statusJson?.inProgress && phaseRef.current === 'IDLE') {
              dispatch({ type: 'START_HANDSHAKE' });
            }
            return;
          }
        }
      } catch {
        // Fallback to POST /pair if status check fails
      }
      if (!cancelled && autoStart) {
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
    autoStart,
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
    onPaired: notifyPairedOnce,
  });

  useEffect(() => {
    if (state.phase !== 'QR_READY' || !state.qr) return;
    const timer = window.setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, QR_TICK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.phase, state.qr]);

  const liveStageMessage = useWaWebLoadTimer(stageInfo.stage, stageInfo.message);

  const retry = useCallback(
    (overrideMode?: PairingMode) => void startPairing(activeTab, overrideMode ?? mode),
    [startPairing, activeTab, mode]
  );

  const purgeCacheAndRetry = usePurgeCacheAndRetry(
    account ? resolveCanonicalPairingPhoneDigits(account) : null,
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
    stage: stageInfo.stage,
    stageMessage: liveStageMessage,
    progressPct: stageInfo.progressPct,
    maskedPhone: maskPhoneDisplay(account?.phone ?? ''),
    retry,
    purgeCacheAndRetry,
    handleClose,
  };
}
