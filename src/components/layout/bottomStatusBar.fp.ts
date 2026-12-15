/**
 * bottomStatusBar.fp.ts — Pure functional privacy masking (AEG-043-P)
 * Sanitizes sensitive property/landlord identifiers in status bar logs.
 */

const SENSITIVE_KEY_PATTERN =
  /(doorNumber|plotNumber|sdNumber|municipalityNo|dewaPremiseNo|ownerPhone|landlordPhone|ownerMobile|mobile|phone|email)/gi;

const PHONE_PATTERN = /(?:\+?\d[\d\s\-()]{6,}\d)/g;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

export function sanitizeStatusLogMessage(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(
      new RegExp(`(${SENSITIVE_KEY_PATTERN.source})\\s*[:=]\\s*([^\\s,;]+)`, 'gi'),
      '$1: [MASKED]'
    )
    .replace(EMAIL_PATTERN, '[MASKED_EMAIL]')
    .replace(PHONE_PATTERN, '[MASKED_PHONE]');
}
