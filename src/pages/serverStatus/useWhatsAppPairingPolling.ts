// src/pages/serverStatus/useWhatsAppPairingPolling.ts (< 350 lines | AEG-042)
import { useEffect } from 'react';
import { authFetch } from '../../utils/authFetch';
import { toCanonicalSimId } from './primaryMasterCard.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import type {
  PairingMachineAction,
  PairingModalPhase,
} from '../../features/whatsapp/pairingMachine.fp';

interface UseWhatsAppPairingPollingParams {
  account: WhatsAppFleetAccount | null;
  phase: PairingModalPhase;
  clearHandshakeTimeout: () => void;
  dispatch: React.Dispatch<PairingMachineAction>;
  onPaired?: () => void;
}

const PAIRING_POLL_INTERVAL_MS = 10_000;

export function useWhatsAppPairingPolling({
  account,
  phase,
  clearHandshakeTimeout,
  dispatch,
  onPaired,
}: UseWhatsAppPairingPollingParams): void {
  useEffect(() => {
    if (!account || (phase !== 'CODE_READY' && phase !== 'QR_READY' && phase !== 'PREPARING')) {
      return;
    }
    const canonicalId = toCanonicalSimId(account.id, account.role === 'PRIMARY_MASTER');
    let cancelled = false;
    let intervalId: number | null = null;

    const pollStatus = async () => {
      try {
        const res = await authFetch(
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalId)}/pairing-status`
        );
        if (res.status === 429) {
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
          return;
        }
        if (!res.ok || cancelled) return;
        const json = (await res.json().catch(() => null)) as {
          status?: string;
          state?: string;
          connected?: boolean;
          paired?: boolean;
        } | null;
        if (!json || cancelled) return;
        const nextStatus = String(json.status ?? json.state ?? '').toUpperCase();
        if (
          nextStatus === 'READY' ||
          nextStatus === 'CONNECTED' ||
          nextStatus === 'PAIRED' ||
          json.connected === true ||
          json.paired === true
        ) {
          clearHandshakeTimeout();
          dispatch({ type: 'PAIRED' });
          onPaired?.();
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    intervalId = window.setInterval(() => {
      void pollStatus();
    }, PAIRING_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [account, phase, clearHandshakeTimeout, dispatch, onPaired]);
}
