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

export interface CompactBreadcrumbItem {
  id: string;
  label: string;
  route: string;
  isActive: boolean;
  isEllipsis?: boolean;
}

/**
 * Middle-truncates deep breadcrumb paths so the root and last 2 segments
 * remain visible without overflowing the Adaptive Flex footer.
 */
export function compactBreadcrumbSegments(
  segments: readonly CompactBreadcrumbItem[],
  maxVisible = 4
): CompactBreadcrumbItem[] {
  if (segments.length <= maxVisible) {
    return [...segments];
  }
  const first = segments[0];
  const tail = segments.slice(-2);
  return [
    first,
    {
      id: 'seg-ellipsis',
      label: '...',
      route: segments[segments.length - 3]?.route ?? first.route,
      isActive: false,
      isEllipsis: true,
    },
    ...tail,
  ];
}

export const FOOTER_COLLAPSED_STORAGE_KEY = 'wc_footer_collapsed';
export const FOOTER_MOBILE_TAB_STORAGE_KEY = 'wc_footer_mobile_tab';
export type FooterMobileTab = 'breadcrumbs' | 'status';

export function readStoredBoolean(key: string, fallback = false): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const val = window.localStorage.getItem(key);
    return val === null ? fallback : val === 'true';
  } catch {
    return fallback;
  }
}

export function writeStoredValue(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
