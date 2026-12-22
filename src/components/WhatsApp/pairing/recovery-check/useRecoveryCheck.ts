// src/components/WhatsApp/pairing/recovery-check/useRecoveryCheck.ts (< 350 lines | AEG-042)
import { useEffect, useState } from 'react';
import { executeApiFetch } from '../../../../hooks/api/apiFetchCore.fp';
import { PAIRING_HANDSHAKE_TIMEOUT_MS } from '../pairing.constants';
import { isRecoveredSimStatus } from '../pairing.fp';
import type { ReconnectResponse } from '../pairing.types';

export function useRecoveryCheck(simId: string, onRecovered: () => void): boolean {
  const [isRecoveringSession, setIsRecoveringSession] = useState(true);

  useEffect(() => {
    let active = true;
    const checkRecovery = async () => {
      try {
        const res = await executeApiFetch<ReconnectResponse>({
          url: `/api/whatsapp/fleet/${encodeURIComponent(simId)}/reconnect`,
          method: 'POST',
          body: JSON.stringify({ forceNewPairing: false }),
          timeoutMs: PAIRING_HANDSHAKE_TIMEOUT_MS,
          maxRetries: 0,
        });
        if (!active) return;
        if (res?.data?.mode === 'RESUME_SAVED_SESSION' || isRecoveredSimStatus(res?.data?.status)) {
          onRecovered();
          return;
        }
      } catch {
        // Fall back to manual Code/QR pairing choice
      }
      if (active) {
        setIsRecoveringSession(false);
      }
    };
    void checkRecovery();
    return () => {
      active = false;
    };
  }, [simId, onRecovered]);

  return isRecoveringSession;
}
