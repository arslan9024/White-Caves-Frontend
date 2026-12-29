// shared/domain/whatsappPhoneDigits.fp.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)
import { COMPANY_CONFIG } from '../contracts/company.config';

const E164_DIGITS_REGEX = /^[1-9]\d{6,14}$/;

function getMasterPhoneDigits(): string {
  return COMPANY_CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');
}

/**
 * Normalizes a display, masked (`***0056`), session (`session-971...`), or E.164 (`+971...`)
 * phone identifier into canonical `phoneDigits` before sending fleet API requests.
 * Rejects `session-session-*` double prefixes and legacy non-digit prefixes (returns `''`).
 */
export function toCanonicalPhoneDigits(raw: string, isPrimaryMaster = false): string {
  const masterDigits = getMasterPhoneDigits();
  const trimmed = raw.trim();
  if (!trimmed) {
    return isPrimaryMaster ? masterDigits : '';
  }
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('session-session-')) {
    return '';
  }
  if (lower === 'master' || lower === 'session-master') {
    return masterDigits;
  }
  if (/^[a-z]/i.test(trimmed) && !lower.startsWith('session-')) {
    return '';
  }
  const withoutSession = lower.startsWith('session-') ? trimmed.slice('session-'.length) : trimmed;
  if (withoutSession.includes('***')) {
    return /^\*+\d{4}$/.test(withoutSession) &&
      (isPrimaryMaster || withoutSession.endsWith(masterDigits.slice(-4)))
      ? masterDigits
      : '';
  }
  if (!/^\+?[\d\s()-]+$/.test(withoutSession)) {
    return '';
  }
  const digits = withoutSession.replace(/\D/g, '');
  return E164_DIGITS_REGEX.test(digits) ? digits : '';
}

/**
 * Maps any phone identifier to a `whatsapp-web.js` `LocalAuth`-safe `clientId`
 * (`phoneDigits` only, falling back to `fallbackDigits` or master digits).
 */
export function toLocalAuthClientId(raw: string, fallbackDigits = ''): string {
  const canonical = toCanonicalPhoneDigits(raw);
  if (E164_DIGITS_REGEX.test(canonical)) {
    return canonical;
  }
  const fallback = fallbackDigits.replace(/\D/g, '');
  if (E164_DIGITS_REGEX.test(fallback)) {
    return fallback;
  }
  return getMasterPhoneDigits();
}

/**
 * AEG-043-P privacy masking for UI/logs (`971505760056` or `session-971505760056` -> `***0056`).
 */
export function maskPhoneDigitsForDisplay(phoneDigits: string): string {
  const masterDigits = getMasterPhoneDigits();
  const trimmed = phoneDigits.trim();
  if (!trimmed || trimmed === 'session-master' || trimmed === 'master') {
    return `***${masterDigits.slice(-4)}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `***${digits.slice(-4)}`;
  }
  return trimmed;
}

/**
 * Resolves 0-based positional slot index dynamically via `findIndex(phoneDigits)`.
 */
export function resolveSimSlotIndex<T extends { readonly phoneDigits: string }>(
  items: readonly T[],
  phoneDigits: string
): number {
  return items.findIndex(x => x.phoneDigits === phoneDigits);
}
