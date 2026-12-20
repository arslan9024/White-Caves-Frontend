// src/features/whatsapp/hooks/usePairingCooldownTimer.ts
// @public-api (consumed by src/pages/serverStatus/PrimaryMasterAccountCard.tsx)
import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

export interface PairingCooldownState {
  remainingSeconds: number;
  reason: string | null;
  maskedSimId: string | null;
}

export interface UsePairingCooldownTimerOptions {
  onCooldownExpired?: () => void;
  socketUrl?: string;
}

export function usePairingCooldownTimer(options: UsePairingCooldownTimerOptions = {}) {
  const { onCooldownExpired, socketUrl } = options;
  const [state, setState] = useState<PairingCooldownState>({
    remainingSeconds: 0,
    reason: null,
    maskedSimId: null,
  });
  const wasActiveRef = useRef(false);
  const onExpiredRef = useRef(onCooldownExpired);
  useEffect(() => {
    onExpiredRef.current = onCooldownExpired;
  }, [onCooldownExpired]);

  const triggerCooldown = useCallback(
    (retryAfterSeconds: number, reason = 'PAIRING_COOLDOWN', maskedSimId: string | null = null) => {
      const safeSec = Math.max(0, Math.ceil(retryAfterSeconds));
      if (safeSec > 0) {
        wasActiveRef.current = true;
      }
      setState({
        remainingSeconds: safeSec,
        reason,
        maskedSimId,
      });
    },
    []
  );

  useEffect(() => {
    const socket = io(socketUrl ?? '', { transports: ['websocket', 'polling'] });
    const handleCooldown = (payload: {
      simId?: string;
      remainingSeconds?: number;
      reason?: string;
    }) => {
      if (typeof payload?.remainingSeconds === 'number' && payload.remainingSeconds > 0) {
        triggerCooldown(
          payload.remainingSeconds,
          payload.reason ?? 'PAIRING_COOLDOWN',
          payload.simId ?? null
        );
      }
    };

    const handleWarmup = (payload: { simId?: string; reason?: string }) => {
      if (payload?.reason) {
        setState(prev => ({
          ...prev,
          reason: payload.reason ?? prev.reason,
          maskedSimId: payload.simId ?? prev.maskedSimId,
        }));
      }
    };

    socket.on('whatsapp:pairing:cooldown', handleCooldown);
    socket.on('whatsapp:vault_warmup', handleWarmup);
    return () => {
      socket.off('whatsapp:pairing:cooldown', handleCooldown);
      socket.off('whatsapp:vault_warmup', handleWarmup);
      socket.disconnect();
    };
  }, [socketUrl, triggerCooldown]);

  useEffect(() => {
    if (state.remainingSeconds <= 0) {
      if (wasActiveRef.current) {
        wasActiveRef.current = false;
        onExpiredRef.current?.();
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setState(prev => ({
        ...prev,
        remainingSeconds: Math.max(0, prev.remainingSeconds - 1),
      }));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [state.remainingSeconds]);

  return {
    remainingSeconds: state.remainingSeconds,
    reason: state.reason,
    maskedSimId: state.maskedSimId,
    triggerCooldown,
  };
}
