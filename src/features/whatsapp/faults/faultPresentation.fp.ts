/**
 * Pure FP View-Model Mapper for WhatsApp Fleet Faults (AEG-046)
 */

export type WhatsAppFaultCode =
  'SESSION_INVALIDATED' | 'BROWSER_CRASH' | 'STALE_HEARTBEAT' | 'LOCK_CONFLICT';

export interface FaultPresentationModel {
  code: WhatsAppFaultCode;
  title: string;
  summary: string;
  ctaLabel: string;
  badgeClass: string;
  requiresRelink: boolean;
}

const FAULT_PRESENTATION_MAP: Record<WhatsAppFaultCode, FaultPresentationModel> = {
  SESSION_INVALIDATED: {
    code: 'SESSION_INVALIDATED',
    title: 'Device Unlinked or Session Expired',
    summary:
      'WhatsApp logged out this session (phone unlinked, 4-device limit reached, or security check triggered).',
    ctaLabel: 'Generate 8-Digit Pairing Code',
    badgeClass: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    requiresRelink: true,
  },
  BROWSER_CRASH: {
    code: 'BROWSER_CRASH',
    title: 'Headless Browser Disconnected',
    summary:
      'The Chromium/Puppeteer worker crashed or closed unexpectedly. Bounded auto-recovery is active.',
    ctaLabel: 'Force Relaunch',
    badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    requiresRelink: false,
  },
  STALE_HEARTBEAT: {
    code: 'STALE_HEARTBEAT',
    title: 'Stale Heartbeat (> 60s)',
    summary:
      'No heartbeat telemetry received within the 60-second window. The worker may be frozen.',
    ctaLabel: 'Clear Lock & Probe',
    badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    requiresRelink: false,
  },
  LOCK_CONFLICT: {
    code: 'LOCK_CONFLICT',
    title: 'LocalAuth Lock Conflict',
    summary: 'A stale Chromium SingletonLock/Cookie/Socket is blocking this session directory.',
    ctaLabel: 'Clear Lock & Probe',
    badgeClass: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    requiresRelink: false,
  },
};

export function mapFaultToPresentation(code: WhatsAppFaultCode): FaultPresentationModel {
  return FAULT_PRESENTATION_MAP[code];
}
