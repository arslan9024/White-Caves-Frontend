export type FleetSimRole = 'MASTER' | 'HUNTER' | 'CLOSER' | 'AGENT';

export type FleetSimStatus =
  'READY' | 'PAIRING' | 'SYNCING' | 'NEEDS_PAIRING' | 'DISCONNECTED' | 'UNDER_REVIEW' | 'COOLDOWN';

export interface FleetSimEntity {
  id: string;
  slotIndex: number;
  label: string;
  role: FleetSimRole;
  phoneMasked: string;
  phoneHash: string;
  status: FleetSimStatus;
  deviceLinked: boolean;
  dailySent: number;
  dailyCap: number;
  vaultShards: string;
  connectedAt: number | null;
  lastHeartbeatAt: number;
}

export interface FleetTelemetrySummary {
  totalConfigured: number;
  totalConnected: number;
  totalDispatching: number;
  activeCapacityPct: number;
}

const GHOST_SUFFIX_PATTERN = /(?:^|\D)0000$/;

const STATUS_PRIORITY: Record<FleetSimStatus, number> = {
  PAIRING: 0,
  SYNCING: 0,
  READY: 1,
  NEEDS_PAIRING: 2,
  COOLDOWN: 3,
  DISCONNECTED: 4,
  UNDER_REVIEW: 5,
};

export function isValidFleetSim(
  sim: Partial<FleetSimEntity> | null | undefined
): sim is FleetSimEntity {
  if (!sim || typeof sim.id !== 'string') return false;
  const trimmedId = sim.id.trim();
  if (!trimmedId || GHOST_SUFFIX_PATTERN.test(trimmedId)) return false;
  if (typeof sim.phoneMasked === 'string' && GHOST_SUFFIX_PATTERN.test(sim.phoneMasked.trim())) {
    return false;
  }
  return true;
}

export function hydrateFleetMap(sims: readonly FleetSimEntity[]): Map<string, FleetSimEntity> {
  const map = new Map<string, FleetSimEntity>();
  for (const sim of sims) {
    if (!isValidFleetSim(sim)) continue;
    map.set(sim.id, { ...sim });
  }
  return map;
}

export function patchFleetMap(
  currentMap: ReadonlyMap<string, FleetSimEntity>,
  incomingSims: readonly Partial<FleetSimEntity>[]
): Map<string, FleetSimEntity> {
  const next = new Map<string, FleetSimEntity>();
  for (const [id, sim] of currentMap.entries()) {
    if (isValidFleetSim(sim)) {
      next.set(id, { ...sim });
    }
  }

  for (const patch of incomingSims) {
    if (!patch || typeof patch.id !== 'string') continue;
    const trimmedId = patch.id.trim();
    if (!trimmedId || GHOST_SUFFIX_PATTERN.test(trimmedId)) continue;
    if (
      typeof patch.phoneMasked === 'string' &&
      GHOST_SUFFIX_PATTERN.test(patch.phoneMasked.trim())
    ) {
      continue;
    }

    const existing = next.get(trimmedId);
    if (!existing && !isValidFleetSim(patch)) continue;

    next.set(trimmedId, {
      ...(existing as FleetSimEntity),
      ...patch,
      id: trimmedId,
    });
  }

  return next;
}

export function selectSortedFleetRows(
  fleetMap: ReadonlyMap<string, FleetSimEntity>
): FleetSimEntity[] {
  return Array.from(fleetMap.values())
    .filter(isValidFleetSim)
    .sort((a, b) => {
      const priorityA = STATUS_PRIORITY[a.status] ?? 99;
      const priorityB = STATUS_PRIORITY[b.status] ?? 99;
      if (priorityA !== priorityB) return priorityA - priorityB;

      // Fresh-first: most recently connected SIMs rise to Row 1
      const connA = a.connectedAt ?? 0;
      const connB = b.connectedAt ?? 0;
      if (connA !== connB) return connB - connA;

      return a.slotIndex - b.slotIndex;
    });
}

export function selectFleetTelemetry(
  fleetMap: ReadonlyMap<string, FleetSimEntity>
): FleetTelemetrySummary {
  const sims = Array.from(fleetMap.values()).filter(isValidFleetSim);
  const totalConfigured = sims.length;
  const totalConnected = sims.filter(s => s.status === 'READY' || s.deviceLinked).length;
  const totalDispatching = sims.filter(s => s.status === 'READY').length;
  const activeCapacityPct =
    totalConfigured > 0 ? Math.round((totalConnected / totalConfigured) * 100) : 0;

  return {
    totalConfigured,
    totalConnected,
    totalDispatching,
    activeCapacityPct,
  };
}
