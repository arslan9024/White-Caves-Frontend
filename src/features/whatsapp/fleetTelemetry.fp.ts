// src/features/whatsapp/fleetTelemetry.fp.ts (< 350 lines | AEG-042 & AEG-043-P)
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
