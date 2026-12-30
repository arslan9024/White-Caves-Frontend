// src/pages/serverStatus/useWhatsAppPairingSocket.ts (< 350 lines | AEG-042, AEG-046)
import { useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';
import { authFetch } from '../../utils/authFetch';
import { resolveSocketUrl } from '../../config/socketConfig';
import { getActiveSocketAuthToken } from '../../services/socketAuthSync';
import { FLEET_SOCKET_PATH } from './whatsappFleet/fleetRoles.constants';
import { resolveCanonicalPairingPhoneDigits } from './useWaWebLoadTimer';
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

const INTERMEDIATE_STAGE_MAP: Record<string, { message: string; progressPct: number }> = {
  PAIRING: { message: 'Device scanned — pairing in progress...', progressPct: 65 },
  AUTHENTICATING: { message: 'Logging in on WhatsApp...', progressPct: 75 },
  AUTHENTICATED: { message: 'Logging in on WhatsApp...', progressPct: 80 },
  LOGGING_IN: { message: 'Logging in on WhatsApp...', progressPct: 80 },
  SYNCING: { message: 'Logging in & syncing WhatsApp session...', progressPct: 88 },
  AUTHENTICATED_SYNCING: { message: 'Logging in & syncing WhatsApp session...', progressPct: 90 },
  GRACEFUL_SHUTDOWN: { message: 'Finalizing WhatsApp session...', progressPct: 94 },
  RECONNECT_VERIFY: { message: 'Verifying WhatsApp connection...', progressPct: 97 },
};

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
    const token = getActiveSocketAuthToken();
    const socket: Socket = io(resolveSocketUrl(), {
      path: FLEET_SOCKET_PATH,
      withCredentials: true,
      transports: ['websocket', 'polling'],
      ...(token ? { auth: { token } } : {}),
    });
    const canonicalPhoneDigits = resolveCanonicalPairingPhoneDigits(account);

    const matchesPhoneDigits = (incomingId?: string, maskedMsisdn?: string): boolean => {
      if (maskedMsisdn && (maskedMsisdn === account.id || maskedMsisdn === account.phone)) {
        return true;
      }
      if (!incomingId) return false;
      const normalized = incomingId.replace(/^session-/, '');
      return (
        incomingId === account.id ||
        incomingId === canonicalPhoneDigits ||
        normalized === account.id ||
        normalized === canonicalPhoneDigits
      );
    };

    const applyIntermediateStage = (nextStatus: string, phoneDigits: string) => {
      const info = INTERMEDIATE_STAGE_MAP[nextStatus];
      if (!info) return false;
      clearHandshakeTimeout();
      dispatch({ type: 'SYNCING' });
      applyStageEvent({
        phoneDigits,
        stage: nextStatus,
        message: info.message,
        progressPct: info.progressPct,
      });
      return true;
    };

    const handlePairingCode = (payload: SocketPairingPayload) => {
      if (payload?.phoneDigits && !matchesPhoneDigits(payload.phoneDigits)) return;
      const rawCode = payload?.code ?? payload?.pairingCode;
      if (!rawCode) return;
      clearHandshakeTimeout();
      dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(rawCode) });
    };

    const handleStatusUpdate = (payload: { phoneDigits?: string; status?: string }) => {
      if (!matchesPhoneDigits(payload?.phoneDigits)) return;
      const nextStatus = String(payload.status ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
      } else if (payload.phoneDigits) {
        applyIntermediateStage(nextStatus, payload.phoneDigits);
      }
    };

    const handleFleetPairing = (payload: {
      phoneDigits?: string;
      status?: string;
      state?: string;
      code?: string | null;
      qr?: string | null;
      error?: string | null;
    }) => {
      if (!matchesPhoneDigits(payload?.phoneDigits)) return;
      const nextStatus = String(payload.status ?? payload.state ?? '').toUpperCase();
      if (nextStatus === 'READY' || nextStatus === 'CONNECTED') {
        clearHandshakeTimeout();
        dispatch({ type: 'PAIRED' });
        onPaired?.();
      } else if (payload.phoneDigits && applyIntermediateStage(nextStatus, payload.phoneDigits)) {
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
      if (!matchesPhoneDigits(payload?.phoneDigits ?? payload?.sessionId, payload?.maskedMsisdn)) {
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
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalPhoneDigits)}/pairing-status`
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

    return () => {
      socket.off('whatsapp:session:stage', handleStageEvent);
      socket.off('connect', handleReconnectHydrate);
      socket.off('reconnect', handleReconnectHydrate);
      socket.off('whatsapp:pairing:code', handlePairingCode);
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
