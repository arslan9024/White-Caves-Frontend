// src/pages/serverStatus/useWhatsAppPairingSocket.ts (< 350 lines | AEG-042, AEG-046)
import { useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';
import { authFetch } from '../../utils/authFetch';
import { toCanonicalSimId } from './primaryMasterCard.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import type { PairingMachineAction } from '../../features/whatsapp/pairingMachine.fp';
import { formatCodeForDisplay } from './pairingModalHelpers.fp';
import type { PairingStagePayload, SocketPairingPayload } from './useWhatsAppPairing.types';

interface UseWhatsAppPairingSocketParams {
  account: WhatsAppFleetAccount | null;
  clearHandshakeTimeout: () => void;
  dispatch: React.Dispatch<PairingMachineAction>;
  setQrCountdown: React.Dispatch<React.SetStateAction<number>>;
  applyStageEvent: (evt: PairingStagePayload) => void;
  onPaired?: () => void;
}

export function useWhatsAppPairingSocket({
  account,
  clearHandshakeTimeout,
  dispatch,
  setQrCountdown,
  applyStageEvent,
  onPaired,
}: UseWhatsAppPairingSocketParams): void {
  useEffect(() => {
    if (!account) return;
    const socket: Socket = io({ withCredentials: true, transports: ['websocket', 'polling'] });
    const canonicalId = toCanonicalSimId(account.id, account.role === 'PRIMARY_MASTER');

    const handlePairingCode = (payload: SocketPairingPayload) => {
      if (payload?.simId && payload.simId !== account.id) return;
      const rawCode = payload?.code ?? payload?.pairingCode;
      if (!rawCode) return;
      clearHandshakeTimeout();
      dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(rawCode) });
    };

    const handleStatusUpdate = (payload: { simId?: string; status?: string }) => {
      if (!payload?.simId) return;
      if (payload.simId !== account.id && payload.simId !== canonicalId) return;
      const nextStatus = String(payload.status ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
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
      if (payload.simId !== account.id && payload.simId !== canonicalId) return;
      const nextStatus = String(payload.status ?? payload.state ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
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

    const handleStageEvent = (payload: PairingStagePayload) => {
      if (
        payload?.simId &&
        payload.simId !== account.id &&
        payload.simId !== canonicalId &&
        payload.sessionId !== account.id
      ) {
        return;
      }
      applyStageEvent(payload);
    };

    const handleReconnectHydrate = async () => {
      try {
        const res = await authFetch(
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalId)}/pairing-status`
        );
        if (res.ok) {
          const statusJson = await res.json().catch(() => null);
          if (statusJson?.stage) applyStageEvent(statusJson.stage);
          const nextStatus = String(statusJson?.status ?? statusJson?.state ?? '').toUpperCase();
          if (
            nextStatus === 'READY' ||
            nextStatus === 'CONNECTED' ||
            nextStatus === 'PAIRED' ||
            statusJson?.connected === true ||
            statusJson?.paired === true
          ) {
            clearHandshakeTimeout();
            dispatch({ type: 'PAIRED' });
            onPaired?.();
          }
        }
      } catch {
        // Ignore transient reconnect hydration errors
      }
    };

    socket.on('whatsapp:session:stage', handleStageEvent);
    socket.on('connect', handleReconnectHydrate);
    socket.on('reconnect', handleReconnectHydrate);
    socket.on('whatsapp:pairing_code', handlePairingCode);
    socket.on('pairing_code', handlePairingCode);
    socket.on('whatsapp:fleet:pairing', handleFleetPairing);
    socket.on('whatsapp:fleet:update', handleFleetPairing);
    socket.on('whatsapp:fleet:status', handleStatusUpdate);
    socket.on('whatsapp:session:ready', handleStatusUpdate);

    const pollTimer = window.setInterval(() => {
      void handleReconnectHydrate();
    }, 3000);

    return () => {
      window.clearInterval(pollTimer);
      socket.off('whatsapp:session:stage', handleStageEvent);
      socket.off('connect', handleReconnectHydrate);
      socket.off('reconnect', handleReconnectHydrate);
      socket.off('whatsapp:pairing_code', handlePairingCode);
      socket.off('pairing_code', handlePairingCode);
      socket.off('whatsapp:fleet:pairing', handleFleetPairing);
      socket.off('whatsapp:fleet:update', handleFleetPairing);
      socket.off('whatsapp:fleet:status', handleStatusUpdate);
      socket.off('whatsapp:session:ready', handleStatusUpdate);
      socket.disconnect();
    };
  }, [account, clearHandshakeTimeout, dispatch, setQrCountdown, applyStageEvent, onPaired]);
}
