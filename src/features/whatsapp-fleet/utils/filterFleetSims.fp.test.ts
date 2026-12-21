// src/features/whatsapp-fleet/utils/filterFleetSims.fp.test.ts
import { describe, expect, it } from 'vitest';
import { filterFleetSims, type FleetSimFilterable } from './filterFleetSims.fp';

const SAMPLE_SIMS: readonly FleetSimFilterable[] = [
  {
    simId: 'sim-02',
    maskedPhone: '***9886',
    label: 'Linda',
    role: 'AI_CAMPAIGN',
    status: 'READY',
  },
  {
    simId: 'session-master',
    maskedPhone: '***0056',
    label: 'Master Sovereign',
    role: 'MASTER',
    status: 'DISCONNECTED',
    isPrimaryMaster: true,
  },
  {
    simId: 'sim-03',
    maskedPhone: '***3595',
    label: 'Yamina',
    role: 'AI_CAMPAIGN',
    status: 'NEEDS_PAIRING',
  },
  {
    simId: 'sim-04',
    maskedPhone: '***6136',
    label: 'Dina',
    role: 'HUNTER',
    status: 'UNDER_REVIEW',
  },
  {
    simId: 'sim-05',
    maskedPhone: '***0096',
    label: 'Grant Ward',
    role: 'AGENT_HUNTER',
    status: 'CONNECTED',
  },
];

describe('filterFleetSims.fp', () => {
  it('pins session-master (***0056) first when included by active filters', () => {
    const result = filterFleetSims(SAMPLE_SIMS, {
      searchQuery: '',
      status: 'ALL',
      roleTier: 'ALL',
    });
    expect(result.map(s => s.simId)).toEqual([
      'session-master',
      'sim-02',
      'sim-03',
      'sim-04',
      'sim-05',
    ]);
  });

  it('filters case-insensitively by masked digits (***0056), SIM ID, and persona label', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '***0056',
        status: 'ALL',
        roleTier: 'ALL',
      }).map(s => s.simId)
    ).toEqual(['session-master']);

    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: 'yamina',
        status: 'ALL',
        roleTier: 'ALL',
      }).map(s => s.simId)
    ).toEqual(['sim-03']);

    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: 'SIM-05',
        status: 'ALL',
        roleTier: 'ALL',
      }).map(s => s.simId)
    ).toEqual(['sim-05']);
  });

  it('filters by status dropdown values including backend status variants', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '',
        status: 'READY',
        roleTier: 'ALL',
      }).map(s => s.simId)
    ).toEqual(['sim-02', 'sim-05']);

    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '',
        status: 'UNDER_REVIEW',
        roleTier: 'ALL',
      }).map(s => s.simId)
    ).toEqual(['sim-04']);
  });

  it('supports combined search, status, and role/tier filters', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: 'grant',
        status: 'READY',
        roleTier: 'AGENT_HUNTER',
      }).map(s => s.simId)
    ).toEqual(['sim-05']);
  });

  it('returns an empty array when 0 SIMs match active criteria', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: 'non-existent-sim',
        status: 'READY',
        roleTier: 'MASTER',
      })
    ).toEqual([]);
  });
});
