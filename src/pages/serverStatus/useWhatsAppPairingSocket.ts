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
    const isMaster =
      account.role === 'PRIMARY_MASTER' || account.role === 'MASTER' || account.id === '***0056';
    const canonicalId = isMaster ? 'sim-0' : toCanonicalSimId(account.id, false);

    const matchesSimId = (incomingId?: string, maskedMsisdn?: string): boolean => {
      if (maskedMsisdn && (maskedMsisdn === account.id || maskedMsisdn === account.phone)) {
        return true;
      }
      if (!incomingId) return false;
      const normalized = incomingId.replace(/^session-/, '');
      return (
        incomingId === account.id ||
        incomingId === canonicalId ||
        normalized === account.id ||
        normalized === canonicalId
      );
    };

    const applyIntermediateStage = (nextStatus: string, simId: string) => {
      const stageMap: Record<string, { message: string; progressPct: number }> = {
        PAIRING: { message: 'Device scanned — pairing in progress...', progressPct: 65 },
        AUTHENTICATING: { message: 'Logging in on WhatsApp...', progressPct: 75 },
        LOGGING_IN: { message: 'Logging in on WhatsApp...', progressPct: 80 },
        SYNCING: { message: 'Connected — syncing session...', progressPct: 90 },
      };
      const info = stageMap[nextStatus];
      if (!info) return false;
      clearHandshakeTimeout();
      dispatch({ type: 'START_HANDSHAKE' });
      applyStageEvent({
        simId,
        stage: nextStatus,
        message: info.message,
        progressPct: info.progressPct,
      });
      return true;
    };

    const handlePairingCode = (payload: SocketPairingPayload) => {
      if (payload?.simId && !matchesSimId(payload.simId)) return;
      const rawCode = payload?.code ?? payload?.pairingCode;
      if (!rawCode) return;
      clearHandshakeTimeout();
      dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(rawCode) });
    };

    const handleStatusUpdate = (payload: { simId?: string; status?: string }) => {
      if (!matchesSimId(payload?.simId)) return;
      const nextStatus = String(payload.status ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
      } else if (payload.simId) {
        applyIntermediateStage(nextStatus, payload.simId);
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
      if (!matchesSimId(payload?.simId)) return;
      const nextStatus = String(payload.status ?? payload.state ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
      } else if (payload.simId && applyIntermediateStage(nextStatus, payload.simId)) {
        return;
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

    const handleStageEvent = (payload: PairingStagePayload & { maskedMsisdn?: string }) => {
      if (!matchesSimId(payload?.simId ?? payload?.sessionId, payload?.maskedMsisdn)) {
        return;
      }
      const stageUpper = String(payload?.stage ?? '').toUpperCase();
      if (stageUpper === 'AUTHENTICATED' || stageUpper === 'SYNCING') {
        clearHandshakeTimeout();
        dispatch({ type: 'SYNCING' });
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
    socket.on('whatsapp:pairing:code', handlePairingCode);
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
