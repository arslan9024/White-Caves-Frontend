// src/components/WhatsApp/pairing/recovery-check/useRecoveryCheck.ts (< 350 lines | AEG-042)
import { useEffect, useState } from 'react';
import { executeApiFetch } from '../../../../hooks/api/apiFetchCore.fp';
import { PAIRING_CONTEXT_TIMEOUT_MS } from '../pairing.constants';
import { isRecoveredSimStatus } from '../pairing.fp';
import type { PairingContextResponse } from '../pairing.types';

export function useRecoveryCheck(simId: string, onRecovered: () => void): boolean {
  const [isRecoveringSession, setIsRecoveringSession] = useState(true);

  useEffect(() => {
    let active = true;
    const checkRecovery = async () => {
      try {
        const res = await executeApiFetch<PairingContextResponse>({
          url: `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/pairing-context`,
          method: 'GET',
          timeoutMs: PAIRING_CONTEXT_TIMEOUT_MS,
          maxRetries: 0,
        });
        if (!active) return;
        if (isRecoveredSimStatus(res?.status)) {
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
