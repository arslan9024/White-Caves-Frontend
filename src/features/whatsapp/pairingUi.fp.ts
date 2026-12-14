// src/features/whatsapp/pairingUi.fp.ts (< 350 lines | AEG-042 & AEG-043-P)
export function formatPairingCodeDisplay(code: string): string {
  const clean = code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (clean.length !== 8) return clean;
  return `${clean.slice(0, 4)}-${clean.slice(4)}`;
}

export function computeRemainingCooldown(
  expiresAtIso: string | null,
  nowMs: number = Date.now()
): number {
  if (!expiresAtIso) return 0;
  const diff = Math.ceil((Date.parse(expiresAtIso) - nowMs) / 1000);
  return diff > 0 ? diff : 0;
}

export function maskFleetPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return '***';
  return `+${digits.slice(0, 5)}***${digits.slice(-4)}`;
}
