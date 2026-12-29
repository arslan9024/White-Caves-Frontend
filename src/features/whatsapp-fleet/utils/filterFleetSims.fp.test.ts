// src/features/whatsapp-fleet/utils/filterFleetSims.fp.test.ts
import { describe, expect, it } from 'vitest';
import { filterFleetSims, type FleetSimFilterable } from './filterFleetSims.fp';

const SAMPLE_SIMS: readonly FleetSimFilterable[] = [
  {
    phoneDigits: '971589969886',
    maskedPhone: '***9886',
    label: 'Linda',
    role: 'AI_CAMPAIGN',
    status: 'READY',
  },
  {
    phoneDigits: '971505760056',
    maskedPhone: '***0056',
    label: 'Master Sovereign',
    role: 'MASTER',
    status: 'DISCONNECTED',
    isPrimaryMaster: true,
  },
  {
    phoneDigits: '971553633595',
    maskedPhone: '***3595',
    label: 'Yamina',
    role: 'AI_CAMPAIGN',
    status: 'NEEDS_PAIRING',
  },
  {
    phoneDigits: '971563616136',
    maskedPhone: '***6136',
    label: 'Dina',
    role: 'HUNTER',
    status: 'UNDER_REVIEW',
  },
  {
    phoneDigits: '971501230096',
    maskedPhone: '***0096',
    label: 'Grant Ward',
    role: 'AGENT_HUNTER',
    status: 'CONNECTED',
  },
];

describe('filterFleetSims.fp', () => {
  it('pins master (***0056) first when included by active filters', () => {
    const result = filterFleetSims(SAMPLE_SIMS, {
      searchQuery: '',
      status: 'ALL',
      roleTier: 'ALL',
    });
    expect(result.map(s => s.phoneDigits)).toEqual([
      '971505760056',
      '971589969886',
      '971553633595',
      '971563616136',
      '971501230096',
    ]);
  });

  it('filters case-insensitively by masked digits (***0056), phoneDigits, and persona label', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '***0056',
        status: 'ALL',
        roleTier: 'ALL',
      }).map(s => s.phoneDigits)
    ).toEqual(['971505760056']);

    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: 'yamina',
        status: 'ALL',
        roleTier: 'ALL',
      }).map(s => s.phoneDigits)
    ).toEqual(['971553633595']);

    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '971501230096',
        status: 'ALL',
        roleTier: 'ALL',
      }).map(s => s.phoneDigits)
    ).toEqual(['971501230096']);
  });

  it('filters by status dropdown values including backend status variants', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '',
        status: 'READY',
        roleTier: 'ALL',
      }).map(s => s.phoneDigits)
    ).toEqual(['971589969886', '971501230096']);

    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: '',
        status: 'UNDER_REVIEW',
        roleTier: 'ALL',
      }).map(s => s.phoneDigits)
    ).toEqual(['971563616136']);
  });

  it('supports combined search, status, and role/tier filters', () => {
    expect(
      filterFleetSims(SAMPLE_SIMS, {
        searchQuery: 'grant',
        status: 'READY',
        roleTier: 'AGENT_HUNTER',
      }).map(s => s.phoneDigits)
    ).toEqual(['971501230096']);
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
