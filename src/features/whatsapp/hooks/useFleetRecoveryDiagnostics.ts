/**
 * useFleetRecoveryDiagnostics.ts — Subscribes to Socket.IO fleet recovery/launch events
 * and stores typed error state without adding a React Context (AEG-003/AEG-041).
 * AEG-042 (<350 lines) | AEG-043-P (Masked phone/ID display)
 */

import { useCallback, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { invalidateApiCacheByTags, useOptimizedApi } from '../../../hooks/api';

export interface FleetRecoveryDiagnosticError {
  sessionId: string;
  maskedPhone: string;
  errorCode: string;
  message: string;
  timestamp: string;
}

interface FleetRecoverySocketPayload {
  sessionId?: string;
  simId?: string;
  maskedPhone?: string;
  code?: string;
  errorCode?: string;
  message?: string;
  errorDetail?: string;
  timestamp?: string;
}

export function useFleetRecoveryDiagnostics() {
  const [error, setError] = useState<FleetRecoveryDiagnosticError | null>(null);
  const { data: initialSnapshot } = useOptimizedApi<
    FleetRecoverySocketPayload & { status?: string }
  >('/api/whatsapp/fleet/health', {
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
      setError({
        sessionId: payload.sessionId ?? payload.simId ?? 'session-master',
        maskedPhone: payload.maskedPhone ?? payload.simId ?? '***',
        errorCode: payload.code ?? payload.errorCode ?? 'BROWSER_LAUNCH_FAILED',
        message: msg,
        timestamp: payload.timestamp ?? new Date().toISOString(),
      });
    };

    socket.on('whatsapp:fleet_recovery_error', handleDiagnostic);
    socket.on(
      'whatsapp:fleet_health',
      (payload: FleetRecoverySocketPayload & { status?: string }) => {
        invalidateApiCacheByTags(['whatsapp-fleet', 'linda']);
        if (payload.status === 'FAILED' && payload.errorDetail) {
          handleDiagnostic(payload);
        } else if (payload.status === 'READY') {
          setError(null);
        }
      }
    );

    return () => {
      socket.off('whatsapp:fleet_recovery_error', handleDiagnostic);
      socket.disconnect();
    };
  }, []);

  return { error, dismissError, initialSnapshot };
}
