import { describe, it, expect, vi } from 'vitest';
import {
  DEFAULT_TARGET_SLOTS,
  filterAvailableTargetSlots,
  executeActorMobility,
} from '../actorMobility.fp';
import { ONTOLOGY_ACTOR_MOBILITY_ENDPOINT } from '../ontologyEndpoints.constants';

describe('actorMobility.fp', () => {
  it('filters promotion slots from SUPERVISOR to AMGR with available capacity', () => {
    const slots = filterAvailableTargetSlots(DEFAULT_TARGET_SLOTS, 'PROMOTE_ACTOR', 'SUPERVISOR');
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every(s => s.tier === 'AMGR' && s.occupancy < s.capacity)).toBe(true);
  });

  it('returns empty slots when promoting a DIRECTOR or demoting a SUPERVISOR', () => {
    expect(filterAvailableTargetSlots(DEFAULT_TARGET_SLOTS, 'PROMOTE_ACTOR', 'DIRECTOR')).toEqual(
      []
    );
    expect(filterAvailableTargetSlots(DEFAULT_TARGET_SLOTS, 'DEMOTE_ACTOR', 'SUPERVISOR')).toEqual(
      []
    );
  });

  it('posts actor mobility payload to the canonical endpoint', async () => {
    const mockFetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, status: 200 }),
    });

    const result = await executeActorMobility(
      {
        employeeId: 'EMP-001',
        action: 'TRANSFER_ACTOR',
        targetObjectId: 'SEC-06-01-01',
      },
      mockFetcher as unknown as typeof fetch
    );

    expect(mockFetcher).toHaveBeenCalledWith(
      ONTOLOGY_ACTOR_MOBILITY_ENDPOINT,
      expect.objectContaining({ method: 'POST' })
    );
    expect(result.ok).toBe(true);
  });
});
