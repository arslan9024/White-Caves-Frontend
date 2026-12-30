// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/fleetSelection.fp.ts
// AEGIS V6.0 | Pure Master-Detail Selection & Auto-Focus Selectors (< 80 lines)
// ============================================================================

import type { FleetSim, FleetSimStatus } from './types/fleet.types';

const AUTO_FOCUS_PRIORITY_STATUSES: ReadonlySet<FleetSimStatus> = new Set([
  'NEEDS_PAIRING',
  'DISCONNECTED',
]);

/**
 * 1.1 Resolve the active SIM phoneDigits for the Master-Detail inspector.
 * Preserves user selection when still present; otherwise auto-focuses the
 * first DISCONNECTED or NEEDS_PAIRING SIM, falling back to the first SIM.
 */
export function resolveSelectedSimPhoneDigits(
  sims: readonly FleetSim[],
  currentSelectedDigits: string | null
): string | null {
  if (sims.length === 0) return null;

  if (currentSelectedDigits && sims.some(sim => sim.phoneDigits === currentSelectedDigits)) {
    return currentSelectedDigits;
  }

  const attentionSim = sims.find(sim => AUTO_FOCUS_PRIORITY_STATUSES.has(sim.status));
  return attentionSim?.phoneDigits ?? sims[0]?.phoneDigits ?? null;
}

/**
 * 1.2 Return the active FleetSim entity for the Col 3 inspector.
 */
export function selectActiveInspectorSim(
  sims: readonly FleetSim[],
  selectedDigits: string | null
): FleetSim | null {
  const resolvedDigits = resolveSelectedSimPhoneDigits(sims, selectedDigits);
  if (!resolvedDigits) return null;
  return sims.find(sim => sim.phoneDigits === resolvedDigits) ?? null;
}

/**
 * 1.3 Determine whether a SIM status requires pairing or recovery attention.
 */
/**
 * 1.3 Determine whether a SIM status requires pairing or recovery attention.
 */
export function isSimAttentionStatus(status: FleetSimStatus): boolean {
  return (
    status === 'DISCONNECTED' ||
    status === 'NEEDS_PAIRING' ||
    status === 'PAIRING' ||
    status === 'COOLDOWN' ||
    status === 'UNDER_REVIEW'
  );
}

/**
 * 1.4 Project a FleetSim entity into the pairing inspector account contract.
 */
export function toPairingAccount(sim: FleetSim | null) {
  if (!sim) return null;
  return {
    id: sim.phoneDigits,
    phone: sim.phoneNumber ?? '',
    label: sim.label ?? sim.phoneDigits,
    role: sim.role,
    status: sim.status,
  };
}
