// src/pages/serverStatus/primaryMasterCard.fp.ts
// Pure helpers for PrimaryMasterAccountCard (AEG-042 <350 lines, AEG-043-P masking)

export function formatDuration(seconds?: number | null): string {
  if (seconds === undefined || seconds === null || seconds < 0) return 'N/A';
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

export function maskPhoneDigits(phoneDigits?: string | null): string {
  if (!phoneDigits) return 'Unassigned';
  if (phoneDigits.toLowerCase() === 'master') return 'master';
  const digits = phoneDigits.replace(/\D/g, '');
  if (digits.length >= 4) return `***${digits.slice(-4)}`;
  return phoneDigits;
}

export function computeCooldownUntilMs(retryAfterSeconds?: number, nowMs = Date.now()): number {
  const safe = Math.max(0, Number(retryAfterSeconds ?? 0));
  return safe > 0 ? nowMs + (safe + 15) * 1000 : 0;
}

export function getRemainingCooldownSec(cooldownUntilMs: number, nowMs = Date.now()): number {
  if (cooldownUntilMs <= nowMs) return 0;
  return Math.ceil((cooldownUntilMs - nowMs) / 1000);
}

export interface MasterScheduleSnapshot {
  scheduleState: string;
  isWorkAllowed: boolean;
  nextTransitionAtGst: string;
  queuedOffHoursInboundCount: number;
}

export function getScheduleBadgeMeta(
  scheduleState?: string | null,
  status?: string | null
): {
  label: string;
  className: string;
} {
  const normalized = (scheduleState ?? '').toUpperCase();
  const normalizedStatus = (status ?? '').toUpperCase();
  if (normalized === 'WORKING' || normalized === 'ACTIVE_WORK') {
    return { label: 'WORKING', className: 'bg-emerald-500/20 text-emerald-300' };
  }
  if (normalized === 'DAY_BREAK') {
    return { label: 'DAY_BREAK', className: 'bg-amber-500/20 text-amber-300' };
  }
  if (normalizedStatus === 'READY' || normalizedStatus === 'ONLINE') {
    return {
      label: 'READY (Night Rest — Outbound Paused until 08:00 GST)',
      className: 'bg-slate-700/60 text-emerald-300',
    };
  }
  return { label: 'NIGHT_REST', className: 'bg-slate-700/60 text-slate-300' };
}

export interface FleetSimHealthItem {
  phoneDigits: string;
  role?: string;
  tier?: string;
  status: string;
  uptimeSeconds?: number;
  lastBackupAgeSeconds?: number | null;
  pairingCode?: string | null;
  dispatchMode?: 'DISPATCHING' | 'STANDBY_CURFEW' | 'UNDER_REVIEW' | 'OFFLINE';
  nextDispatchWindowLabel?: string | null;
}

export interface FleetHealthResponse {
  success?: boolean;
  data?: {
    sims?: FleetSimHealthItem[];
    entries?: FleetSimHealthItem[];
    availableActions?: { canRecoverMaster?: boolean; reviewGuardReason?: string | null };
    pairingState?: { masterNeedsPairing?: boolean; masterPairingCode?: string | null };
    masterSchedule?: MasterScheduleSnapshot | null;
    queuedInboundReplies?: number;
  };
}

export interface RecoverMasterResponse {
  success?: boolean;
  retryAfterSeconds?: number;
  data?: { phoneDigits?: string; status?: string; pairingCode?: string | null };
}

export {
  maskPhoneDigitsForDisplay,
  toCanonicalPhoneDigits,
  toLocalAuthClientId,
} from '../../../shared/domain/whatsappPhoneDigits.fp';
