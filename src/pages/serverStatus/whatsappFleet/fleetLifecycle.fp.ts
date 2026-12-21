// src/pages/serverStatus/whatsappFleet/fleetLifecycle.fp.ts (< 350 lines | AEG-042)
import type { FleetSimSnapshotDTO, FleetSimStage } from './whatsappFleet.types';

export type FleetFilterPill = 'ALL' | 'READY' | 'NEEDS_PAIRING' | 'COOLDOWN';

export interface FleetSummaryStats {
  readyCount: number;
  pairingCount: number;
  cooldownCount: number;
  offlineCount: number;
  needsPairingCount: number;
}

const READY_STAGES: ReadonlySet<FleetSimStage> = new Set(['READY', 'CONNECTED']);
const PAIRING_STAGES: ReadonlySet<FleetSimStage> = new Set([
  'INITIALIZING',
  'PAIRING',
  'AUTHENTICATED',
  'SYNCING',
  'RECOVERING',
]);

/**
 * Monotonic sequence guard: only accept incoming fleet snapshots with strictly newer `seq`.
 */
export function shouldAcceptFleetUpdate(
  currentSeq: number,
  incomingSeq: number | null | undefined
): boolean {
  if (typeof incomingSeq !== 'number' || !Number.isFinite(incomingSeq)) {
    return false;
  }
  return incomingSeq > currentSeq;
}

/**
 * Formats a cooldown duration in seconds as `MM:SS`.
 */
export function formatCooldownMmSs(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Computes remaining cooldown seconds from `retryAfterSeconds` or `cooldownUntil`.
 */
export function computeCooldownRemainingSeconds(
  sim: Pick<FleetSimSnapshotDTO, 'retryAfterSeconds' | 'cooldownUntil'>,
  nowMs = Date.now()
): number {
  if (typeof sim.retryAfterSeconds === 'number' && Number.isFinite(sim.retryAfterSeconds)) {
    return Math.max(0, Math.ceil(sim.retryAfterSeconds));
  }
  if (sim.cooldownUntil) {
    const untilMs = Date.parse(sim.cooldownUntil);
    if (Number.isFinite(untilMs) && untilMs > nowMs) {
      return Math.ceil((untilMs - nowMs) / 1000);
    }
  }
  return 0;
}

export function isSimReady(sim: Pick<FleetSimSnapshotDTO, 'status'>): boolean {
  return READY_STAGES.has(sim.status);
}

export function isSimPairing(sim: Pick<FleetSimSnapshotDTO, 'status'>): boolean {
  return PAIRING_STAGES.has(sim.status);
}

export function isSimNeedsPairing(sim: Pick<FleetSimSnapshotDTO, 'status'>): boolean {
  return sim.status === 'NEEDS_PAIRING';
}

export function isSimInCooldown(
  sim: Pick<FleetSimSnapshotDTO, 'retryAfterSeconds' | 'cooldownUntil'>,
  nowMs = Date.now()
): boolean {
  return computeCooldownRemainingSeconds(sim, nowMs) > 0;
}

/**
 * Computes deterministic fleet summary counts from a list of SIM snapshots.
 */
export function computeFleetSummaryStats(
  sims: readonly FleetSimSnapshotDTO[],
  nowMs = Date.now()
): FleetSummaryStats {
  let readyCount = 0;
  let pairingCount = 0;
  let cooldownCount = 0;
  let offlineCount = 0;
  let needsPairingCount = 0;

  for (const sim of sims) {
    if (isSimInCooldown(sim, nowMs)) {
      cooldownCount += 1;
      continue;
    }
    if (isSimReady(sim)) {
      readyCount += 1;
      continue;
    }
    if (isSimPairing(sim)) {
      pairingCount += 1;
      continue;
    }
    if (isSimNeedsPairing(sim)) {
      needsPairingCount += 1;
    }
    offlineCount += 1;
  }

  return {
    readyCount,
    pairingCount,
    cooldownCount,
    offlineCount,
    needsPairingCount,
  };
}

/**
 * Filters SIMs by the active header filter pill.
 */
export function filterFleetSims(
  sims: readonly FleetSimSnapshotDTO[],
  filter: FleetFilterPill,
  nowMs = Date.now()
): FleetSimSnapshotDTO[] {
  if (filter === 'ALL') return [...sims];
  if (filter === 'READY')
    return sims.filter(sim => !isSimInCooldown(sim, nowMs) && isSimReady(sim));
  if (filter === 'NEEDS_PAIRING') return sims.filter(sim => isSimNeedsPairing(sim));
  return sims.filter(sim => isSimInCooldown(sim, nowMs));
}

export function resolveSimPairButtonLabel(sim: Pick<FleetSimSnapshotDTO, 'status'>): string {
  if (isSimPairing(sim)) return 'PAIRING...';
  if (isSimReady(sim)) return 'RE-PAIR';
  return 'PAIR';
}

export function resolveSimRecoverButtonLabel(sim: Pick<FleetSimSnapshotDTO, 'status'>): string {
  return isSimReady(sim) ? 'SYNC VAULT' : 'RECOVER';
}
