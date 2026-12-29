/**
 * fleetDispatchBadge.fp.ts — Pure FP Fleet Dispatch & Curfew Badge Resolver
 * Distinguishes 24/7 WhatsApp connectivity (READY) from Asia/Dubai GST
 * proactive outreach curfew (08:00–20:00 GST, excluding 13:30–15:00 break)
 * and UNDER_REVIEW read-only lock (***6136).
 * AEG-042 (<350 lines) | AEG-046 (pure FP) | AEG-001 (strict TypeScript)
 */

export type FleetDispatchMode = 'DISPATCHING' | 'STANDBY_CURFEW' | 'UNDER_REVIEW' | 'OFFLINE';

export interface FleetDispatchBadgeMeta {
  readonly mode: FleetDispatchMode;
  readonly label: string;
  readonly className: string;
  readonly nextWindowLabel: string | null;
  readonly isLocked: boolean;
}

const DUBAI_OFFSET_MS = 4 * 60 * 60 * 1000;
const ACTIVE_START_MIN = 8 * 60; // 08:00 GST
const BREAK_START_MIN = 13 * 60 + 30; // 13:30 GST
const BREAK_END_MIN = 15 * 60; // 15:00 GST
const ACTIVE_END_MIN = 20 * 60; // 20:00 GST

export function isSimUnderReviewLock(
  status?: string | null,
  phoneOrMasked?: string | null
): boolean {
  if (String(status ?? '').toUpperCase() === 'UNDER_REVIEW') return true;
  const digits = String(phoneOrMasked ?? '').replace(/\D/g, '');
  return digits.endsWith('6136');
}

export function resolveDubaiCurfewWindow(now: Date = new Date()): {
  readonly allowed: boolean;
  readonly nextWindowLabel: string;
} {
  const dubai = new Date(now.getTime() + DUBAI_OFFSET_MS);
  const mins = dubai.getUTCHours() * 60 + dubai.getUTCMinutes();
  if (mins >= BREAK_START_MIN && mins < BREAK_END_MIN) {
    return { allowed: false, nextWindowLabel: '15:00 GST' };
  }
  if (mins < ACTIVE_START_MIN || mins >= ACTIVE_END_MIN) {
    return { allowed: false, nextWindowLabel: '08:00 GST' };
  }
  return { allowed: true, nextWindowLabel: 'ACTIVE' };
}

export function resolveFleetDispatchBadge(input: {
  readonly status?: string | null;
  readonly phoneOrMasked?: string | null;
  readonly serverDispatchMode?: FleetDispatchMode | null;
  readonly nextDispatchWindowLabel?: string | null;
  readonly now?: Date;
}): FleetDispatchBadgeMeta {
  const locked = isSimUnderReviewLock(input.status, input.phoneOrMasked);
  if (locked || input.serverDispatchMode === 'UNDER_REVIEW') {
    return {
      mode: 'UNDER_REVIEW',
      label: 'UNDER_REVIEW (LOCKED)',
      className: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
      nextWindowLabel: null,
      isLocked: true,
    };
  }

  const normalizedStatus = String(input.status ?? '').toUpperCase();
  const isReady = normalizedStatus === 'READY' || normalizedStatus === 'CONNECTED';
  if (!isReady) {
    return {
      mode: 'OFFLINE',
      label: normalizedStatus || 'OFFLINE',
      className: 'bg-slate-800 text-slate-300 border border-slate-700',
      nextWindowLabel: null,
      isLocked: false,
    };
  }

  const curfew = resolveDubaiCurfewWindow(input.now);
  const mode: FleetDispatchMode =
    input.serverDispatchMode === 'DISPATCHING' || input.serverDispatchMode === 'STANDBY_CURFEW'
      ? input.serverDispatchMode
      : curfew.allowed
        ? 'DISPATCHING'
        : 'STANDBY_CURFEW';

  if (mode === 'DISPATCHING') {
    return {
      mode: 'DISPATCHING',
      label: 'ONLINE · DISPATCHING',
      className: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
      nextWindowLabel: null,
      isLocked: false,
    };
  }

  return {
    mode: 'STANDBY_CURFEW',
    label: 'ONLINE · STANDBY (CURFEW)',
    className: 'bg-amber-500/20 text-amber-200 border border-amber-500/40',
    nextWindowLabel: input.nextDispatchWindowLabel || curfew.nextWindowLabel,
    isLocked: false,
  };
}
