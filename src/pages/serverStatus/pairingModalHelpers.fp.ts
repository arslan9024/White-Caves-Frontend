import { COMPANY_CONFIG } from '../../../shared/contracts/company.config';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { toCanonicalPhoneDigits } from './primaryMasterCard.fp';

/**
 * Pure FP helpers for TuiWhatsAppPairingModal (AEG-046 / AEG-042).
 */

export const MASTER_PHONE_DIGITS = COMPANY_CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');

export function isMasterFleetAccount(acc: WhatsAppFleetAccount): boolean {
  return (
    acc.role === 'PRIMARY_MASTER' ||
    acc.role === 'MASTER' ||
    acc.id === '***0056' ||
    toCanonicalPhoneDigits(acc.phone || acc.id) === MASTER_PHONE_DIGITS
  );
}

export function getCanonicalPairingPhoneDigits(acc: WhatsAppFleetAccount): string {
  if (isMasterFleetAccount(acc)) {
    return MASTER_PHONE_DIGITS;
  }
  return (
    toCanonicalPhoneDigits(acc.id, false) ||
    toCanonicalPhoneDigits(acc.phone ?? '', false) ||
    acc.id
  );
}

export type PairingTab = 'code' | 'qr';

export interface PairingApiResponse {
  success?: boolean;
  code?: string;
  fallbackToQr?: boolean;
  data?: {
    pairingCode?: string;
    qrCode?: string;
    qr?: string;
    status?: string;
    message?: string;
  };
  error?: string;
}

export function cleanPhoneForPairing(phone: string): string {
  return String(phone || '').replace(/\s+/g, '');
}

export function formatCodeForDisplay(code: string): string {
  const clean = String(code || '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();
  if (clean.length === 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
  }
  return clean;
}

export function isAbortError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === 'AbortError' || err.message.includes('SUPERSEDED_BY_NEW_PAIRING'))
  );
}

export const PAIRING_RATE_LIMIT_BUFFER_SEC = 15;

export const ORPHANED_DEVICE_WARNING =
  'Session desynced. Please log out any orphaned Linked Devices on your phone WhatsApp app before pairing.';

export function parseRetryAfterSeconds(
  resData: PairingApiResponse & {
    retryAfterSeconds?: number;
    data?: { retryAfterSeconds?: number };
  },
  fallbackSec = 0
): number {
  const raw = resData?.retryAfterSeconds ?? resData?.data?.retryAfterSeconds ?? fallbackSec;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.ceil(parsed) + PAIRING_RATE_LIMIT_BUFFER_SEC;
}

export function computeCountdownPct(remainingSec: number, totalSec: number): number {
  if (totalSec <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((remainingSec / totalSec) * 100)));
}

export function extractQrFromPairResponse(
  json: Record<string, unknown> | null
): string | undefined {
  if (!json) return undefined;
  const data = json.data as Record<string, unknown> | undefined;
  const val =
    data?.qr ?? data?.qrCode ?? data?.qrDataUrl ?? json.qr ?? json.qrCode ?? json.qrDataUrl;
  return typeof val === 'string' && val.length > 0 ? val : undefined;
}
