// src/features/whatsapp/fleetTelemetry.fp.ts (< 350 lines | AEG-042 & AEG-043-P)
// @public-api (consumed by src/components/WhatsApp/FleetVaultTelemetry.tsx)
export interface SimHealthBadge {
  readonly label: string;
  readonly tone: 'emerald' | 'amber' | 'red' | 'slate';
  readonly tooltip: string;
}

export function formatProbationRemaining(
  endsAtIso: string | null,
  nowMs: number = Date.now()
): string {
  if (!endsAtIso) return 'Standard';
  const diffMs = Date.parse(endsAtIso) - nowMs;
  if (Number.isNaN(diffMs) || diffMs <= 0) return 'Completed';
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m remaining`;
}

export function deriveSimHealthBadge(
  status: string,
  healthScore: number,
  hasVaultBackup: boolean
): SimHealthBadge {
  if (status === 'UNDER_REVIEW') {
    return {
      label: 'UNDER REVIEW',
      tone: 'amber',
      tooltip: 'SIM is under vendor review; outbound and pairing are paused.',
    };
  }
  if (status === 'NEEDS_REPAIR' || healthScore < 40) {
    return {
      label: 'NEEDS REPAIR',
      tone: 'red',
      tooltip: hasVaultBackup
        ? 'Session degraded; vault backup available for restore.'
        : 'Session degraded; no vault backup found.',
    };
  }
  if (status === 'PROBATION') {
    return {
      label: 'PROBATION 2X',
      tone: 'amber',
      tooltip: 'PROBATION_2X_STRICT pacing active (72h safety window).',
    };
  }
  return {
    label: hasVaultBackup ? 'Gen-1 OK' : 'No Snapshot',
    tone: hasVaultBackup ? 'emerald' : 'slate',
    tooltip: hasVaultBackup
      ? `Healthy (${healthScore}/100) with verified vault snapshot.`
      : `Healthy (${healthScore}/100) — snapshot recommended.`,
  };
}

export type FleetPacingMode = 'STANDARD' | 'PROBATION_2X_STRICT' | 'UNDER_REVIEW';

export interface ProbationTransitionEvent {
  readonly phoneDigits: string;
  readonly fromMode: FleetPacingMode;
  readonly toMode: FleetPacingMode;
  readonly dailyLimit: 40 | 20 | 0;
  readonly consecutiveCleanSends: number;
  readonly recoveryThreshold: 15;
  readonly timestamp: string;
  readonly sentToday?: number;
  readonly nextEligibleAtMs?: number;
}

export interface FleetSimTransitionTarget {
  readonly phoneDigits: string;
  readonly maskedPhone: string;
  readonly status: 'READY' | 'PROBATION' | 'UNDER_REVIEW' | 'NEEDS_REPAIR';
  readonly probationMode: 'PROBATION_2X_STRICT' | 'STANDARD';
  readonly pacingMode?: FleetPacingMode;
  readonly dailyLimit?: 40 | 20 | 0;
  readonly consecutiveCleanSends?: number;
  readonly recoveryThreshold?: number;
  readonly sentToday?: number;
  readonly nextEligibleAtMs?: number;
}

export function applyProbationTransitionToSims<T extends FleetSimTransitionTarget>(
  sims: readonly T[],
  event: ProbationTransitionEvent
): T[] {
  const tail = event.phoneDigits.slice(-4);
  return sims.map(sim => {
    const matches =
      sim.phoneDigits === event.phoneDigits ||
      sim.maskedPhone === event.phoneDigits ||
      (tail.length === 4 && (sim.phoneDigits.endsWith(tail) || sim.maskedPhone.endsWith(tail)));
    if (!matches) return sim;

    const nextStatus: T['status'] =
      event.toMode === 'UNDER_REVIEW'
        ? 'UNDER_REVIEW'
        : event.toMode === 'PROBATION_2X_STRICT'
          ? 'PROBATION'
          : 'READY';

    return {
      ...sim,
      status: nextStatus,
      pacingMode: event.toMode,
      probationMode: event.toMode === 'PROBATION_2X_STRICT' ? 'PROBATION_2X_STRICT' : 'STANDARD',
      dailyLimit: event.dailyLimit,
      consecutiveCleanSends: event.consecutiveCleanSends,
      recoveryThreshold: event.recoveryThreshold,
      sentToday: typeof event.sentToday === 'number' ? event.sentToday : sim.sentToday,
      nextEligibleAtMs:
        typeof event.nextEligibleAtMs === 'number' ? event.nextEligibleAtMs : sim.nextEligibleAtMs,
    };
  });
}
