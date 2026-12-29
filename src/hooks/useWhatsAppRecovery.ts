/**
 * useWhatsAppRecovery.ts — Synchronized WhatsApp Master/SIM recovery hook.
 * Hydrates via GET /api/whatsapp/fleet/health, listens to Socket.IO stage & pairing code events,
 * and enforces a 30s client-side watchdog to unlock Force Unlink & Generate New Code.
 * AEG-042 (<350 lines) | Zero server-data in React Context.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { COMPANY_CONFIG } from '../../shared/contracts/company.config';
import { toCanonicalPhoneDigits } from '../../shared/domain/whatsappPhoneDigits.fp';

export type RecoveryStatusBadge =
  'IDLE' | 'RECOVERING' | 'READY' | 'NEEDS_PAIRING' | 'DISCONNECTED' | 'COOLDOWN';

export interface WhatsAppRecoveryState {
  readonly phoneDigits: string;
  readonly sessionId: string;
  readonly statusBadge: RecoveryStatusBadge;
  readonly progress: number;
  readonly isRecovering: boolean;
  readonly lastHeartbeatAt: string | null;
  readonly pairingCode: string | null;
  readonly canForceUnlink: boolean;
  readonly timeoutHint: string | null;
  readonly errorDetail: string | null;
}

const WATCHDOG_TIMEOUT_MS = 30_000;
const MASTER_PHONE_DIGITS = COMPANY_CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');

export function useWhatsAppRecovery(phoneDigits = MASTER_PHONE_DIGITS, isOpen = true) {
  const canonicalPhoneDigits = toCanonicalPhoneDigits(phoneDigits, true) || MASTER_PHONE_DIGITS;
  const targetSessionId = `session-${canonicalPhoneDigits}`;

  const [state, setState] = useState<WhatsAppRecoveryState>({
    phoneDigits: canonicalPhoneDigits,
    sessionId: targetSessionId,
    statusBadge: 'IDLE',
    progress: 0,
    isRecovering: false,
    lastHeartbeatAt: null,
    pairingCode: null,
    canForceUnlink: false,
    timeoutHint: null,
    errorDetail: null,
  });

  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current) {
      clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const armWatchdog = useCallback(() => {
    clearWatchdog();
    watchdogRef.current = setTimeout(() => {
      setState(prev => {
        if (prev.progress > 0 && prev.statusBadge !== 'RECOVERING') return prev;
        return {
          ...prev,
          canForceUnlink: true,
          timeoutHint:
            'Recovery stalled at 0% for >30s. Use "Force Unlink & Generate New Code" to clear stale locks.',
        };
      });
    }, WATCHDOG_TIMEOUT_MS);
  }, [clearWatchdog]);

  const hydrateHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/whatsapp/fleet/health', { credentials: 'include' });
      if (!res.ok) return;
      const json = (await res.json()) as {
        data?: {
          sims?: Array<{
            phoneDigits?: string;
            sessionId?: string;
            status?: string;
            lastHeartbeatAt?: string;
            isPrimaryMaster?: boolean;
          }>;
        };
      };
      const sims = json.data?.sims ?? [];
      const target =
        sims.find(
          s =>
            s.phoneDigits === canonicalPhoneDigits ||
            s.sessionId === targetSessionId ||
            s.isPrimaryMaster
        ) ?? sims[0];
      if (!target) return;

      const rawStatus = String(
        target.status ?? 'DISCONNECTED'
      ).toUpperCase() as RecoveryStatusBadge;
      const recovering = rawStatus === 'RECOVERING';
      setState(prev => ({
        ...prev,
        statusBadge: rawStatus,
        isRecovering: recovering,
        progress: rawStatus === 'READY' ? 100 : recovering ? Math.max(prev.progress, 10) : 0,
        lastHeartbeatAt: target.lastHeartbeatAt ?? prev.lastHeartbeatAt,
      }));
    } catch {
      // Non-fatal hydration failure; socket events will update state
    }
  }, [canonicalPhoneDigits, targetSessionId]);

  useEffect(() => {
    if (!isOpen) return;
    void hydrateHealth();

    const socket: Socket = io({ withCredentials: true, transports: ['websocket', 'polling'] });

    const handleStage = (payload: {
      phoneDigits?: string;
      sessionId?: string;
      stage?: string;
      progress?: number;
      lastHeartbeatAt?: string;
      errorDetail?: string;
    }) => {
      if (payload.phoneDigits && payload.phoneDigits !== canonicalPhoneDigits) return;
      if (payload.sessionId && payload.sessionId !== targetSessionId) return;
      const nextProgress = typeof payload.progress === 'number' ? payload.progress : 0;
      const stageUpper = String(payload.stage ?? 'RECOVERING').toUpperCase() as RecoveryStatusBadge;
      const recovering = stageUpper === 'RECOVERING' || (nextProgress > 0 && nextProgress < 100);

      if (nextProgress > 0) {
        clearWatchdog();
      }

      setState(prev => ({
        ...prev,
        statusBadge: recovering ? 'RECOVERING' : stageUpper,
        isRecovering: recovering,
        progress: nextProgress,
        lastHeartbeatAt: payload.lastHeartbeatAt ?? prev.lastHeartbeatAt,
        canForceUnlink: stageUpper === 'NEEDS_PAIRING' ? true : prev.canForceUnlink,
        timeoutHint: nextProgress > 0 ? null : prev.timeoutHint,
        errorDetail: payload.errorDetail ?? null,
      }));
    };

    const handlePairingCode = (payload: {
      phoneDigits?: string;
      sessionId?: string;
      code?: string;
    }) => {
      if (payload.phoneDigits && payload.phoneDigits !== canonicalPhoneDigits) return;
      if (payload.sessionId && payload.sessionId !== targetSessionId) return;
      clearWatchdog();
      setState(prev => ({
        ...prev,
        statusBadge: 'NEEDS_PAIRING',
        isRecovering: false,
        progress: 100,
        pairingCode: payload.code ?? prev.pairingCode,
        canForceUnlink: true,
        timeoutHint: null,
      }));
    };

    socket.on('whatsapp:session:stage', handleStage);
    socket.on('whatsapp:pairing:code', handlePairingCode);

    return () => {
      clearWatchdog();
      socket.off('whatsapp:session:stage', handleStage);
      socket.off('whatsapp:pairing:code', handlePairingCode);
      socket.disconnect();
    };
  }, [armWatchdog, canonicalPhoneDigits, clearWatchdog, hydrateHealth, isOpen, targetSessionId]);

  const triggerRecover = useCallback(async () => {
    setState(prev => ({
      ...prev,
      statusBadge: 'RECOVERING',
      isRecovering: true,
      progress: 10,
      timeoutHint: null,
      errorDetail: null,
    }));
    armWatchdog();

    const endpoint =
      canonicalPhoneDigits === MASTER_PHONE_DIGITS
        ? '/api/whatsapp/fleet/master/recover'
        : `/api/whatsapp/fleet/${encodeURIComponent(canonicalPhoneDigits)}/recover`;

    const res = await fetch(endpoint, { method: 'POST', credentials: 'include' });
    if (!res.ok && res.status !== 202) {
      clearWatchdog();
      setState(prev => ({
        ...prev,
        statusBadge: 'DISCONNECTED',
        isRecovering: false,
        progress: 0,
        canForceUnlink: true,
        errorDetail: `Recovery request failed (${res.status})`,
      }));
    }
  }, [armWatchdog, canonicalPhoneDigits, clearWatchdog]);

  const triggerForceUnlink = useCallback(async () => {
    clearWatchdog();
    setState(prev => ({
      ...prev,
      statusBadge: 'RECOVERING',
      isRecovering: true,
      progress: 25,
      timeoutHint: null,
      errorDetail: null,
    }));

    const res = await fetch(
      `/api/whatsapp/fleet/${encodeURIComponent(canonicalPhoneDigits)}/force-unlink`,
      {
        method: 'POST',
        credentials: 'include',
      }
    );
    if (res.ok) {
      const json = (await res.json()) as { pairingResult?: { code?: string } };
      setState(prev => ({
        ...prev,
        statusBadge: 'NEEDS_PAIRING',
        isRecovering: false,
        progress: 100,
        pairingCode: json.pairingResult?.code ?? prev.pairingCode,
        canForceUnlink: true,
      }));
    }
  }, [canonicalPhoneDigits, clearWatchdog]);

  return {
    ...state,
    triggerRecover,
    triggerForceUnlink,
    refreshHealth: hydrateHealth,
  };
}
