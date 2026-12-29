import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { applyRateLimit429Guard, reconcilePostPairingState } from './postPairingLifecycle.fp';
import type {
  PostPairingFleetEvent,
  PostPairingLifecycleState,
} from './postPairingLifecycle.types';

const INITIAL_STATE: PostPairingLifecycleState = {
  status: 'DISCONNECTED',
  deviceLinked: false,
  threeWayVerified: false,
  rateLimited429: false,
  retryAfterSeconds: null,
  errorMessage: null,
  updatedAt: null,
};

export function usePostPairingLiveSync(
  targetPhoneDigits: string,
  onRefreshHealth?: () => Promise<void> | void
) {
  const [lifecycle, setLifecycle] = useState<PostPairingLifecycleState>(INITIAL_STATE);
  const inFlightRef = useRef<boolean>(false);

  const handleEvent = useCallback(
    (payload: PostPairingFleetEvent) => {
      const normalizedTarget = targetPhoneDigits.replace(/^session-/, '').trim();
      const eventPhoneDigits = String(payload.phoneDigits ?? payload.sessionId ?? '')
        .replace(/^session-/, '')
        .trim();
      if (
        normalizedTarget &&
        eventPhoneDigits &&
        eventPhoneDigits !== normalizedTarget &&
        eventPhoneDigits !== 'master'
      ) {
        return;
      }
      setLifecycle(prev => reconcilePostPairingState(prev, payload));
    },
    [targetPhoneDigits]
  );

  useEffect(() => {
    const socket = io({ path: '/socket.io', transports: ['websocket', 'polling'] });

    socket.on('whatsapp:fleet:update', handleEvent);
    socket.on('whatsapp:session:stage', handleEvent);

    return () => {
      socket.off('whatsapp:fleet:update', handleEvent);
      socket.off('whatsapp:session:stage', handleEvent);
      socket.disconnect();
    };
  }, [handleEvent]);

  const triggerSingleFlightRefresh = useCallback(async () => {
    if (inFlightRef.current || !onRefreshHealth) return;
    inFlightRef.current = true;
    try {
      await onRefreshHealth();
    } finally {
      inFlightRef.current = false;
    }
  }, [onRefreshHealth]);

  const report429 = useCallback((retryAfterSeconds: number | null, message: string) => {
    setLifecycle(prev => applyRateLimit429Guard(prev, retryAfterSeconds, message));
  }, []);

  return {
    lifecycle,
    report429,
    triggerSingleFlightRefresh,
  };
}
