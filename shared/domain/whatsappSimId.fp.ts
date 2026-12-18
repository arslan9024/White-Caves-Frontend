// shared/domain/whatsappSimId.fp.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)

/**
 * Normalizes a display, masked (`***0056`), or E.164 (`+971...`) SIM ID into
 * a canonical server-safe `simId` before sending fleet API requests.
 */
export function toCanonicalSimId(simId: string, isPrimaryMaster = false): string {
  const trimmed = simId.trim();
  if (!trimmed) return 'session-master';
  if (trimmed.includes('***')) {
    return isPrimaryMaster || trimmed.endsWith('0056')
      ? 'session-master'
      : trimmed.replace(/\*+/g, '');
  }
  if (trimmed.startsWith('+')) {
    const digits = trimmed.replace(/\D/g, '');
    return digits ? `session-${digits}` : 'session-master';
  }
  return trimmed;
}

/**
 * Maps any `simId` to a `whatsapp-web.js` `LocalAuth`-safe `clientId`
 * (alphanumeric, underscores, and hyphens only).
 */
export function toLocalAuthClientId(simId: string, fallbackDigits = ''): string {
  const canonical = toCanonicalSimId(simId);
  const stripped = canonical.startsWith('session-')
    ? canonical.slice('session-'.length)
    : canonical;
  if (/^[a-zA-Z0-9_-]+$/.test(stripped)) {
    return stripped;
  }
  const digits = fallbackDigits.replace(/\D/g, '');
  return digits || 'master';
}

/**
 * AEG-043-P privacy masking for UI/logs (`session-971505760056` -> `***0056`).
 */
export function maskSimIdForDisplay(simId: string): string {
  const trimmed = simId.trim();
  if (!trimmed || trimmed === 'session-master' || trimmed === 'master') {
    return '***0056';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `***${digits.slice(-4)}`;
  }
  return trimmed;
}
