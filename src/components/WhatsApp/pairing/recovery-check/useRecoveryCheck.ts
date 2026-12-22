// src/components/WhatsApp/pairing/recovery-check/useRecoveryCheck.ts (< 350 lines | AEG-042)
import { useCallback, useEffect, useState } from 'react';
import { executeApiFetch } from '../../../../hooks/api/apiFetchCore.fp';
import { PAIRING_HANDSHAKE_TIMEOUT_MS } from '../pairing.constants';
import { isRecoveredSimStatus } from '../pairing.fp';
import type { ReconnectResponse } from '../pairing.types';

export interface RecoveryCheckState {
  readonly isRecoveringSession: boolean;
  readonly recoveryFailed: boolean;
  readonly triggerRecovery: () => Promise<void>;
}

export function useRecoveryCheck(simId: string, onRecovered: () => void): RecoveryCheckState {
  const [isRecoveringSession, setIsRecoveringSession] = useState(true);
  const [recoveryFailed, setRecoveryFailed] = useState(false);

  const triggerRecovery = useCallback(async () => {
    setIsRecoveringSession(true);
    setRecoveryFailed(false);
    try {
      const res = await executeApiFetch<ReconnectResponse>({
        url: `/api/whatsapp/fleet/${encodeURIComponent(simId)}/reconnect`,
        method: 'POST',
        body: JSON.stringify({ forceNewPairing: false }),
        timeoutMs: PAIRING_HANDSHAKE_TIMEOUT_MS,
        maxRetries: 0,
      });
      if (res?.data?.mode === 'RESUME_SAVED_SESSION' || isRecoveredSimStatus(res?.data?.status)) {
        onRecovered();
        return;
      }
      setRecoveryFailed(true);
    } catch {
      setRecoveryFailed(true);
    }
    setIsRecoveringSession(false);
  }, [simId, onRecovered]);

  useEffect(() => {
    void triggerRecovery();
  }, [triggerRecovery]);

  return { isRecoveringSession, recoveryFailed, triggerRecovery };
}
