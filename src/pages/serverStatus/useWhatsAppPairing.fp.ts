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
export const QR_TICK_INTERVAL_MS = 1000;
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

/**
 * Pure check for whether a hydrated `CONNECTED`/`READY` stage is stale
 * relative to an account that is currently `DISCONNECTED` or `OFFLINE`.
 */
export function isStaleConnectedStatus(
  accountStatus: string | undefined,
  stageName: string | undefined
): boolean {
  const normalizedAccount = String(accountStatus ?? '').toUpperCase();
  const normalizedStage = String(stageName ?? '').toUpperCase();
  return (
    (normalizedAccount === 'DISCONNECTED' || normalizedAccount === 'OFFLINE') &&
    (normalizedStage === 'CONNECTED' || normalizedStage === 'READY')
  );
}

export type StageEventResolution =
  | { kind: 'RATE_LIMITED'; message: string; retryAfterSeconds: number }
  | { kind: 'PAIRED' }
  | { kind: 'SYNCING'; message: string }
  | { kind: 'CODE_RECEIVED'; code: string }
  | { kind: 'QR_RECEIVED'; qr: string }
  | { kind: 'FAIL'; message: string }
  | { kind: 'NONE' };

/**
 * Pure mapper from a socket/status `PairingStagePayload` to a state transition.
 */
export function resolveStageEvent(evt: PairingStagePayload): StageEventResolution {
  if (typeof evt.retryAfterSeconds === 'number' && evt.retryAfterSeconds > 0) {
    return {
      kind: 'RATE_LIMITED',
      message: evt.error || evt.message || `Rate limited. Retry after ${evt.retryAfterSeconds}s`,
      retryAfterSeconds: evt.retryAfterSeconds,
    };
  }

  switch (evt.stage) {
    case 'CONNECTED':
    case 'READY':
      return { kind: 'PAIRED' };
    case 'AUTHENTICATED_SYNCING':
      return { kind: 'SYNCING', message: evt.message || 'Linking device & syncing session...' };
    case 'CODE_READY':
      return evt.pairingCode
        ? { kind: 'CODE_RECEIVED', code: formatCodeForDisplay(evt.pairingCode) }
        : { kind: 'NONE' };
    case 'QR_READY':
    case 'QR_FALLBACK':
      return evt.qrDataUrl ? { kind: 'QR_RECEIVED', qr: evt.qrDataUrl } : { kind: 'NONE' };
    case 'ERROR':
      return { kind: 'FAIL', message: evt.error || evt.message || 'Pairing failed' };
    default:
      return { kind: 'NONE' };
  }
}
