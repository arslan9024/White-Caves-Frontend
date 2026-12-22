import { describe, it, expect } from 'vitest';
import {
  buildGenerateContractPayload,
  countPopulatedAddenda,
  deriveStepStates,
  formatOfferAmountAed,
  formatOfferDate,
  isStepAccessible,
  normalizeOfferPayload,
} from './ContractGeneratorPage.fp';
import { CONTRACT_GEN_STEPS, DEFAULT_CONTRACT_CUSTOMIZATIONS } from './ContractGeneratorPage.data';
import type { GeneratedContract } from './ContractGeneratorPage.types';

const SAMPLE_CONTRACT: GeneratedContract = {
  id: 'c-1',
  contractNumber: 'WC-FORMF-001',
  templateType: 'DLD_FORM_F',
  offerId: 'offer-1',
  status: 'DRAFT',
};

describe('ContractGeneratorPage.fp', () => {
  it('formats AED offer amounts safely', () => {
    expect(formatOfferAmountAed(2500000)).toBe('AED 2,500,000');
    expect(formatOfferAmountAed(undefined)).toBe('AED 0');
    expect(formatOfferAmountAed(Number.NaN)).toBe('AED 0');
  });

  it('formats valid dates and returns dash for invalid/missing dates', () => {
    expect(formatOfferDate(undefined)).toBe('—');
    expect(formatOfferDate('not-a-date')).toBe('—');
    expect(formatOfferDate('2026-05-10T00:00:00.000Z')).toContain('2026');
  });

  it('normalizes nested and flat offer payloads', () => {
    expect(normalizeOfferPayload(null)).toBeNull();
    expect(normalizeOfferPayload({})).toBeNull();
    expect(normalizeOfferPayload({ data: { id: 'o-1', offerAmount: 1000000 } })).toEqual({
      id: 'o-1',
      offerAmount: 1000000,
    });
    expect(normalizeOfferPayload({ id: 'o-2', offerAmount: 900000 })).toEqual({
      id: 'o-2',
      offerAmount: 900000,
    });
  });

  it('derives step states and accessibility guards', () => {
    const states = deriveStepStates(CONTRACT_GEN_STEPS, 'customize');
    expect(states.map(s => s.state)).toEqual(['completed', 'completed', 'current', 'upcoming']);

    expect(isStepAccessible('preview', null)).toBe(true);
    expect(isStepAccessible('review', null)).toBe(false);
    expect(isStepAccessible('customize', SAMPLE_CONTRACT)).toBe(true);
  });

  it('builds contract generation payload omitting blank addenda', () => {
    expect(
      buildGenerateContractPayload('White Caves Real Estate LLC', DEFAULT_CONTRACT_CUSTOMIZATIONS)
    ).toEqual({ companyName: 'White Caves Real Estate LLC' });

    const custom = {
      specialConditions: '  NOC within 14 days  ',
      paymentSchedule: '',
      handoverNotes: 'Vacant on transfer',
    };
    expect(countPopulatedAddenda(custom)).toBe(2);
    expect(buildGenerateContractPayload('White Caves Real Estate LLC', custom)).toEqual({
      companyName: 'White Caves Real Estate LLC',
      customizations: {
        specialConditions: 'NOC within 14 days',
        handoverNotes: 'Vacant on transfer',
      },
    });
  });
});
