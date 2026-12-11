/**
 * Pure FP helpers for TuiWhatsAppPairingModal (AEG-046 / AEG-042).
 */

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

export function computeCountdownPct(remainingSec: number, totalSec: number): number {
  if (totalSec <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((remainingSec / totalSec) * 100)));
}
