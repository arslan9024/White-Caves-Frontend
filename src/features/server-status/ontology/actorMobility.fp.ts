/**
 * @file src/features/server-status/ontology/actorMobility.fp.ts
 * @description Pure target-slot selectors and 1-12-9-12-9 capacity helpers for Actor Rank Mobility.
 * @governance AEG-042 (< 350 lines), AEG-046 (Pure FP), AEG-047 (Strict TypeScript)
 */

import { invalidateApiCacheByTags } from '../../../hooks/api';
import { clearRupTriadCache } from '../../../utils/ontologyRelationsCache.fp';
import { ONTOLOGY_ACTOR_MOBILITY_ENDPOINT } from './ontologyEndpoints.constants';

export type MobilityActionType = 'PROMOTE_ACTOR' | 'DEMOTE_ACTOR' | 'TRANSFER_ACTOR';
export type RankTier = 'SUPERVISOR' | 'AMGR' | 'MANAGER' | 'DIRECTOR';

export interface TargetSlotOption {
  readonly id: string;
  readonly label: string;
  readonly tier: RankTier;
  readonly occupancy: number;
  readonly capacity: number;
}

export interface ActorMobilityApiResponse {
  readonly ok: boolean;
  readonly status?: number;
  readonly error?: string;
  readonly actor?: {
    readonly employeeId: string;
    readonly rankTier: RankTier;
    readonly stationedAtObjectId: string;
    readonly workstationId: string | null;
    readonly rbacRole: string;
  };
  readonly materializedWorkstationId?: string | null;
  readonly releasedWorkstationId?: string | null;
}

export const DEFAULT_TARGET_SLOTS: readonly TargetSlotOption[] = [
  {
    id: 'DIV-06-01',
    label: 'Division 06-01 (AMGR Slot)',
    tier: 'AMGR',
    occupancy: 3,
    capacity: 12,
  },
  {
    id: 'DIV-01-01',
    label: 'Division 01-01 (AMGR Slot)',
    tier: 'AMGR',
    occupancy: 4,
    capacity: 12,
  },
  {
    id: 'SEC-06-01-01',
    label: 'Section 06-01-01 (Supervisor)',
    tier: 'SUPERVISOR',
    occupancy: 2,
    capacity: 9,
  },
  {
    id: 'SEC-06-01-02',
    label: 'Section 06-01-02 (Supervisor)',
    tier: 'SUPERVISOR',
    occupancy: 1,
    capacity: 9,
  },
  {
    id: 'DEPT_06',
    label: 'Department 06 (Manager Slot)',
    tier: 'MANAGER',
    occupancy: 2,
    capacity: 9,
  },
  {
    id: 'Floor_06',
    label: 'Floor 06 (Director Slot)',
    tier: 'DIRECTOR',
    occupancy: 5,
    capacity: 12,
  },
];

export function filterAvailableTargetSlots(
  slots: readonly TargetSlotOption[],
  action: MobilityActionType,
  currentRankTier: RankTier
): readonly TargetSlotOption[] {
  const targetTierByAction: Record<MobilityActionType, RankTier | null> = {
    PROMOTE_ACTOR:
      currentRankTier === 'SUPERVISOR'
        ? 'AMGR'
        : currentRankTier === 'AMGR'
          ? 'MANAGER'
          : currentRankTier === 'MANAGER'
            ? 'DIRECTOR'
            : null,
    DEMOTE_ACTOR:
      currentRankTier === 'DIRECTOR'
        ? 'MANAGER'
        : currentRankTier === 'MANAGER'
          ? 'AMGR'
          : currentRankTier === 'AMGR'
            ? 'SUPERVISOR'
            : null,
    TRANSFER_ACTOR: currentRankTier,
  };

  const targetTier = targetTierByAction[action];
  if (!targetTier) return [];
  return slots.filter(slot => slot.tier === targetTier && slot.occupancy < slot.capacity);
}

export async function executeActorMobility(
  payload: {
    employeeId: string;
    action: MobilityActionType;
    targetObjectId: string;
  },
  fetcher: typeof fetch = fetch
): Promise<ActorMobilityApiResponse> {
  const res = await fetcher(ONTOLOGY_ACTOR_MOBILITY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as ActorMobilityApiResponse;
  if (res.ok && data.ok) {
    clearRupTriadCache();
    invalidateApiCacheByTags(['ontology', 'actors', 'rup-triad']);
  }
  return data;
}
