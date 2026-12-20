// src/pages/serverStatus/useWhatsAppPairing.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)
import { useState, useEffect, useCallback, useReducer, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { authFetch } from '../../utils/authFetch';
import { toCanonicalSimId } from './primaryMasterCard.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import {
  type PairingModalPhase,
  INITIAL_PAIRING_MACHINE_STATE,
  pairingMachineReducer,
  maskPhoneDisplay,
} from '../../features/whatsapp/pairingMachine.fp';
import { type PairingTab, formatCodeForDisplay, isAbortError } from './pairingModalHelpers.fp';

const HANDSHAKE_TIMEOUT_MS = 95_000;

interface FleetPairApiResponse {
  readonly success?: boolean;
  readonly code?: string;
  readonly pairingCode?: string;
  readonly qr?: string;
  readonly qrCode?: string;
  readonly error?: string;
  readonly message?: string;
  readonly retryAfterSeconds?: number;
  readonly data?: {
    readonly code?: string;
    readonly pairingCode?: string;
    readonly qr?: string;
    readonly qrCode?: string;
    readonly status?: string;
    readonly message?: string;
  };
}

interface SocketPairingPayload {
  readonly simId?: string;
  readonly code?: string;
  readonly pairingCode?: string;
}

export type PairingMode = 'pair' | 'recover';

export interface UseWhatsAppPairingResult {
  readonly phase: PairingModalPhase;
  readonly mode: PairingMode;
  readonly setMode: (mode: PairingMode) => void;
  readonly activeTab: PairingTab;
  readonly setActiveTab: (tab: PairingTab) => void;
  readonly code: string | null;
  readonly qrDataUrl: string | null;
  readonly qrCountdown: number;
  readonly error: string | null;
  readonly retryAfterSeconds: number | null;
  readonly maskedPhone: string;
  readonly retry: () => void;
  readonly handleClose: () => void;
}

export function useWhatsAppPairing(
  account: WhatsAppFleetAccount | null,
  onClose: () => void,
  _onPaired?: () => void
): UseWhatsAppPairingResult {
  const [mode, setMode] = useState<PairingMode>('pair');
  const [activeTab, setActiveTab] = useState<PairingTab>('code');
  const [qrCountdown, setQrCountdown] = useState<number>(20);
  const [state, dispatch] = useReducer(pairingMachineReducer, INITIAL_PAIRING_MACHINE_STATE);

  const phaseRef = useRef<PairingModalPhase>(state.phase);
  useEffect(() => {
    phaseRef.current = state.phase;
  }, [state.phase]);

  useEffect(() => {
    if (
      state.phase !== 'RATE_LIMITED' ||
      state.retryAfterSeconds === null ||
      state.retryAfterSeconds <= 0
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      dispatch({ type: 'TICK_RATE_LIMIT' });
    }, 1000);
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

  const abortActiveRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    clearHandshakeTimeout();
    abortActiveRequest();
    dispatch({ type: 'RESET' });
    onClose();
  }, [clearHandshakeTimeout, abortActiveRequest, onClose]);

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
        const canonicalId = toCanonicalSimId(account.id, account.role === 'PRIMARY_MASTER');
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
        const rawQr = json?.data?.qr ?? json?.data?.qrCode ?? json?.qr ?? json?.qrCode;
        const resolvedStatus = String(json?.data?.status ?? '').toUpperCase();

        if (resolvedStatus === 'READY' || resolvedStatus === 'CONNECTED') {
          clearHandshakeTimeout();
          dispatch({ type: 'PAIRED' });
          _onPaired?.();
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

  // Trigger pairing immediately when modal opens or tab switches
  useEffect(() => {
    if (!account) {
      clearHandshakeTimeout();
      abortActiveRequest();
      dispatch({ type: 'RESET' });
      return;
    }
    void startPairing(activeTab, mode);
    return () => {
      clearHandshakeTimeout();
      abortActiveRequest();
    };
  }, [account, activeTab, mode, startPairing, clearHandshakeTimeout, abortActiveRequest]);

  // Listen for Socket.io pairing code events (whichever arrives first: REST or Socket)
  useEffect(() => {
    if (!account) return;
    const socket: Socket = io({ withCredentials: true, transports: ['websocket', 'polling'] });

    const handlePairingCode = (payload: SocketPairingPayload) => {
      if (payload?.simId && payload.simId !== account.id) return;
      const rawCode = payload?.code ?? payload?.pairingCode;
      if (!rawCode) return;
      clearHandshakeTimeout();
      dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(rawCode) });
    };

    const handleStatusUpdate = (payload: { simId?: string; status?: string }) => {
      if (!payload?.simId) return;
      const canonicalId = toCanonicalSimId(account.id, account.role === 'PRIMARY_MASTER');
      if (payload.simId !== account.id && payload.simId !== canonicalId) return;
      const nextStatus = String(payload.status ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        _onPaired?.();
      }
    };

    const handleFleetPairing = (payload: {
      simId?: string;
      status?: string;
      state?: string;
      code?: string | null;
      qr?: string | null;
      error?: string | null;
    }) => {
      if (!payload?.simId) return;
      const canonicalId = toCanonicalSimId(account.id, account.role === 'PRIMARY_MASTER');
      if (payload.simId !== account.id && payload.simId !== canonicalId) return;
      const nextStatus = String(payload.status ?? payload.state ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        _onPaired?.();
      } else if (nextStatus === 'CODE_READY' && payload.code) {
        clearHandshakeTimeout();
        dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(payload.code) });
      } else if ((nextStatus === 'QR_READY' || nextStatus === 'QR_FALLBACK') && payload.qr) {
        clearHandshakeTimeout();
        setQrCountdown(20);
        dispatch({ type: 'QR_RECEIVED', qr: payload.qr });
      } else if (nextStatus === 'ERROR' && payload.error) {
        clearHandshakeTimeout();
        dispatch({ type: 'FAIL', message: payload.error });
      }
    };

    socket.on('whatsapp:pairing_code', handlePairingCode);
    socket.on('pairing_code', handlePairingCode);
    socket.on('whatsapp:fleet:pairing', handleFleetPairing);
    socket.on('whatsapp:fleet:update', handleFleetPairing);
    socket.on('whatsapp:fleet:status', handleStatusUpdate);
    socket.on('whatsapp:session:ready', handleStatusUpdate);

    return () => {
      socket.off('whatsapp:pairing_code', handlePairingCode);
      socket.off('pairing_code', handlePairingCode);
      socket.off('whatsapp:fleet:pairing', handleFleetPairing);
      socket.off('whatsapp:fleet:update', handleFleetPairing);
      socket.off('whatsapp:fleet:status', handleStatusUpdate);
      socket.off('whatsapp:session:ready', handleStatusUpdate);
      socket.disconnect();
    };
  }, [account, clearHandshakeTimeout]);

  useEffect(() => {
    if (state.phase !== 'QR_READY' || !state.qr) return;
    const timer = window.setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.phase, state.qr]);

  useEffect(() => {
    if (state.phase !== 'PAIRED') return;
    const closeTimer = window.setTimeout(() => {
      handleClose();
    }, 1500);
    return () => window.clearTimeout(closeTimer);
  }, [state.phase, handleClose]);

  const retry = useCallback(() => {
    void startPairing(activeTab, mode);
  }, [startPairing, activeTab, mode]);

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
    maskedPhone: maskPhoneDisplay(account?.phone ?? ''),
    retry,
    handleClose,
  };
}
