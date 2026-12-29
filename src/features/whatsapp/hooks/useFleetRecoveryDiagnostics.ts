/**
 * useFleetRecoveryDiagnostics.ts — Subscribes to Socket.IO fleet recovery/launch events
 * and stores typed error state without adding a React Context (AEG-003/AEG-041).
 * AEG-042 (<350 lines) | AEG-043-P (Masked phone/ID display)
 */

import { useCallback, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { invalidateApiCacheByTags, useOptimizedApi } from '../../../hooks/api';
import { FLEET_MASTER_PHONE_DIGITS, FLEET_MASTER_SESSION_ID } from '../fleet.constants';
import type { FleetRecoveryDiagnosticError, FleetRecoverySocketPayload } from '../fleet.types';
import { WHATSAPP_FLEET_API_ROUTES } from '../whatsappFleetApi.constants';

export type { FleetRecoveryDiagnosticError };

export function useFleetRecoveryDiagnostics() {
  const [error, setError] = useState<FleetRecoveryDiagnosticError | null>(null);
  const { data: initialSnapshot } = useOptimizedApi<
    FleetRecoverySocketPayload & { status?: string }
  >(WHATSAPP_FLEET_API_ROUTES.HEALTH, {
    staleTime: 30_000,
    tags: ['whatsapp-fleet', 'linda'],
    maxRetries: 1,
  });

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    const socket: Socket = io({
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    const handleDiagnostic = (payload: FleetRecoverySocketPayload) => {
      invalidateApiCacheByTags(['whatsapp-fleet', 'linda']);
      const msg = payload.message ?? payload.errorDetail;
      if (!msg) return;
      const fallbackMask = payload.phoneDigits
        ? payload.phoneDigits.startsWith('***')
          ? payload.phoneDigits
          : `***${payload.phoneDigits.slice(-4)}`
        : '***';
      setError({
        sessionId:
          payload.sessionId ??
          (payload.phoneDigits ? `session-${payload.phoneDigits}` : FLEET_MASTER_SESSION_ID),
        maskedPhone: payload.maskedPhone ?? fallbackMask,
        errorCode: payload.code ?? payload.errorCode ?? 'BROWSER_LAUNCH_FAILED',
        message: msg,
        timestamp: payload.timestamp ?? new Date().toISOString(),
      });
    };

    const handleSocketReconnect = () => {
      invalidateApiCacheByTags(['whatsapp-fleet', 'linda']);
    };
    socket.on('connect', handleSocketReconnect);
    socket.on('whatsapp:fleet_recovery_error', handleDiagnostic);
    const handleReadyClear = (
      payload: FleetRecoverySocketPayload & { status?: string; deviceLinked?: boolean }
    ) => {
      invalidateApiCacheByTags(['whatsapp-fleet', 'linda']);
      const isMaster =
        !payload.sessionId ||
        payload.sessionId === FLEET_MASTER_SESSION_ID ||
        payload.phoneDigits === FLEET_MASTER_PHONE_DIGITS;
      if (
        isMaster &&
        (payload.status === 'READY' || payload.status === 'ONLINE' || payload.deviceLinked === true)
      ) {
        setError(null);
        return;
      }
      if (payload.status === 'FAILED' && payload.errorDetail) {
        handleDiagnostic(payload);
      }
    };

    socket.on('whatsapp:fleet_health', handleReadyClear);
    socket.on('whatsapp:fleet:update', handleReadyClear);

    return () => {
      socket.off('connect', handleSocketReconnect);
      socket.off('whatsapp:fleet_recovery_error', handleDiagnostic);
      socket.off('whatsapp:fleet_health', handleReadyClear);
      socket.off('whatsapp:fleet:update', handleReadyClear);
      socket.disconnect();
    };
  }, []);

  return { error, dismissError, initialSnapshot };
}
