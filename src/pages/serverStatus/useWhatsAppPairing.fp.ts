// src/pages/serverStatus/useWhatsAppPairing.fp.ts (< 350 lines | AEG-042)
import type {
  FleetPairApiResponse,
  PairingMode,
  PairingStagePayload,
} from './useWhatsAppPairing.types';
import {
  type PairingTab,
  extractQrFromPairResponse,
  formatCodeForDisplay,
} from './pairingModalHelpers.fp';

export const HANDSHAKE_TIMEOUT_MS = 95_000;
export const QR_COUNTDOWN_SECONDS = 20;
export const PAIRED_AUTO_CLOSE_MS = 1500;

export type PairingResponseResolution =
  | { kind: 'RATE_LIMITED'; message: string; retryAfterSeconds: number }
  | { kind: 'PAIRED' }
  | { kind: 'FAIL'; message: string }
  | { kind: 'CODE_RECEIVED'; code: string }
  | { kind: 'QR_RECEIVED'; qr: string }
  | { kind: 'NONE' };

/**
 * Pure mapper from HTTP `/pair` response to a deterministic state machine transition.
 */
export function resolvePairApiResponse(
  status: number,
  ok: boolean,
  json: FleetPairApiResponse | null,
  tab: PairingTab,
  targetMode: PairingMode
): PairingResponseResolution {
  if (
    status === 429 ||
    json?.error === 'PairingRateLimitError' ||
    typeof json?.retryAfterSeconds === 'number'
  ) {
    return {
      kind: 'RATE_LIMITED',
      message:
        json?.message || json?.error || 'Rate limited by WhatsApp. Please wait before retrying.',
      retryAfterSeconds: json?.retryAfterSeconds ?? 60,
    };
  }

  if (!ok) {
    return {
      kind: 'FAIL',
      message: json?.message || json?.error || `Pairing failed (HTTP ${status})`,
    };
  }

  const rawCode = json?.data?.code ?? json?.data?.pairingCode ?? json?.code ?? json?.pairingCode;
  const rawQr = extractQrFromPairResponse(json as Record<string, unknown> | null);
  const resolvedStatus = String(json?.data?.status ?? '').toUpperCase();

  if (resolvedStatus === 'READY' || resolvedStatus === 'CONNECTED') {
    return { kind: 'PAIRED' };
  }

  if (targetMode === 'recover') {
    return {
      kind: 'FAIL',
      message:
        json?.message ||
        'Saved session could not be recovered. Switch to Pair Device to pair again.',
    };
  }

  if (tab === 'code' && rawCode) {
    return { kind: 'CODE_RECEIVED', code: formatCodeForDisplay(rawCode) };
  }
  if (tab === 'qr' && rawQr) {
    return { kind: 'QR_RECEIVED', qr: rawQr };
  }

  return { kind: 'NONE' };
}

/**
 * Pure check for whether `pairing-status` hydration already covers the active state.
 */
export function shouldSkipInitPairing(
  statusJson: {
    inProgress?: boolean;
    stage?: PairingStagePayload;
    result?: { status?: string };
  } | null
): boolean {
  if (!statusJson) return false;
  const st = String(statusJson.stage?.stage ?? statusJson.result?.status ?? '').toUpperCase();
  return Boolean(
    statusJson.inProgress ||
    st === 'CODE_READY' ||
    st === 'QR_READY' ||
    st === 'CONNECTED' ||
    st === 'READY' ||
    (typeof statusJson.stage?.retryAfterSeconds === 'number' &&
      statusJson.stage.retryAfterSeconds > 0)
  );
}
