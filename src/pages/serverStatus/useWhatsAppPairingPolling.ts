// src/pages/serverStatus/useWhatsAppPairingPolling.ts (< 350 lines | AEG-042)
import { useEffect } from 'react';
import { authFetch } from '../../utils/authFetch';
import { resolveCanonicalPairingPhoneDigits } from './useWaWebLoadTimer';
import { formatCodeForDisplay } from './pairingModalHelpers.fp';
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
  onStageUpdate?: (stage: string, message: string, progressPct: number) => void;
}

const PAIRING_POLL_INTERVAL_MS = 2_000;
const LOGGING_IN_STAGES = new Set([
  'AUTHENTICATED',
  'AUTHENTICATING',
  'LOGGING_IN',
  'SYNCING',
  'AUTHENTICATED_SYNCING',
  'GRACEFUL_SHUTDOWN',
  'RECONNECT_VERIFY',
]);

export function useWhatsAppPairingPolling({
  account,
  phase,
  clearHandshakeTimeout,
  dispatch,
  onPaired,
  onStageUpdate,
}: UseWhatsAppPairingPollingParams): void {
  useEffect(() => {
    if (
      !account ||
      (phase !== 'CODE_READY' &&
        phase !== 'QR_READY' &&
        phase !== 'PREPARING' &&
        phase !== 'SYNCING')
    ) {
      return;
    }
    const canonicalPhoneDigits = resolveCanonicalPairingPhoneDigits(account);
    let cancelled = false;
    let intervalId: number | null = null;

    const pollStatus = async () => {
      try {
        const res = await authFetch(
          `/api/whatsapp/fleet/sims/${encodeURIComponent(canonicalPhoneDigits)}/pairing-status`
        );
        if (res.status === 429) {
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
          const retryHeader = Number(res.headers.get('retry-after'));
          const retryAfterSeconds =
            Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : 60;
          dispatch({
            type: 'RATE_LIMITED',
            retryAfterSeconds,
            message: `Too many requests. Please wait ${retryAfterSeconds}s before retrying.`,
          });
          return;
        }
        if (!res.ok || cancelled) return;
        const raw = (await res.json().catch(() => null)) as {
          status?: string;
          state?: string;
          connected?: boolean;
          paired?: boolean;
          qr?: string | null;
          qrCode?: string | null;
          qrDataUrl?: string | null;
          code?: string | null;
          pairingCode?: string | null;
          error?: string | null;
          retryAfterSeconds?: number | null;
          result?: {
            status?: string;
            state?: string;
            connected?: boolean;
            paired?: boolean;
            qr?: string | null;
            qrCode?: string | null;
            qrDataUrl?: string | null;
            code?: string | null;
            pairingCode?: string | null;
            error?: string | null;
            retryAfterSeconds?: number | null;
          } | null;
          data?: {
            status?: string;
            state?: string;
            connected?: boolean;
            paired?: boolean;
            qr?: string | null;
            qrCode?: string | null;
            qrDataUrl?: string | null;
            code?: string | null;
            pairingCode?: string | null;
            error?: string | null;
            retryAfterSeconds?: number | null;
          };
        } | null;
        if (!raw || cancelled) return;
        const stageObj = (raw as { stage?: Record<string, unknown> | null }).stage ?? null;
        const json = {
          ...raw,
          ...(raw.data ?? {}),
          ...(raw.result ?? {}),
          ...(stageObj ?? {}),
        };
        const resolvedQr = json.qr ?? json.qrCode ?? json.qrDataUrl ?? null;
        const resolvedCode = json.code ?? json.pairingCode ?? null;
        const nextStatus = String(
          (stageObj?.stage as string | undefined) ?? json.status ?? json.state ?? ''
        ).toUpperCase();
        if ((nextStatus === 'QR_FALLBACK' || nextStatus === 'QR_READY') && resolvedQr) {
          clearHandshakeTimeout();
          dispatch({ type: 'QR_RECEIVED', qr: resolvedQr });
          return;
        }
        if (nextStatus === 'CODE_READY' && resolvedCode) {
          clearHandshakeTimeout();
          dispatch({ type: 'CODE_RECEIVED', code: formatCodeForDisplay(resolvedCode) });
          return;
        }
        if (nextStatus === 'ERROR' || nextStatus === 'FAILED') {
          clearHandshakeTimeout();
          const retrySec =
            json.retryAfterSeconds && json.retryAfterSeconds > 0 ? json.retryAfterSeconds : 60;
          dispatch({
            type: 'FAIL',
            message: json.error ?? `Pairing failed. Retry after ${retrySec}s or use Live QR.`,
          });
          return;
        }
        if (
          nextStatus === 'READY' ||
          nextStatus === 'CONNECTED' ||
          nextStatus === 'PAIRED' ||
          json.connected === true ||
          json.paired === true
        ) {
          clearHandshakeTimeout();
          onStageUpdate?.('READY', 'Connected successfully', 100);
          dispatch({ type: 'PAIRED' });
          onPaired?.();
          return;
        }
        if (LOGGING_IN_STAGES.has(nextStatus)) {
          clearHandshakeTimeout();
          if (phase !== 'SYNCING') {
            onStageUpdate?.(nextStatus, 'Logging in on WhatsApp...', 80);
            dispatch({ type: 'SYNCING' });
          }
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
  }, [account, phase, clearHandshakeTimeout, dispatch, onPaired, onStageUpdate]);
}
