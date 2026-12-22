import { describe, expect, it } from 'vitest';
import { evaluateManRule } from '../manRule.fp';
import type { ManQualificationInput } from '../manRule.types';

describe('evaluateManRule', () => {
  it('routes 3/3 MAN confirmed leads to SQL_PRIORITY_DISPATCH', () => {
    const input: ManQualificationInput = {
      leadId: 'LEAD-001',
      budgetAed: 6_500_000,
      fundingType: 'CASH',
      hasProofOfFunds: true,
      authorityLevel: 'SOLE_DECISION_MAKER',
      needUrgency: 'IMMEDIATE_0_3M',
      useCase: 'INVESTMENT_YIELD',
    };

    const result = evaluateManRule(input);

    expect(result.ok).toBe(true);
    expect(result.status).toBe('EVALUATED');
    expect(result.data?.pillarsConfirmed).toBe(3);
    expect(result.data?.routingGate).toBe('SQL_PRIORITY_DISPATCH');
    expect(result.data?.targetSlaMinutes).toBe(15);
  });

  it('routes 2/3 MAN confirmed leads to MQL_NURTURE_QUALIFY', () => {
    const input: ManQualificationInput = {
      leadId: 'LEAD-002',
      budgetAed: 3_000_000,
      fundingType: 'MORTGAGE_PREAPPROVED',
      hasProofOfFunds: false,
      authorityLevel: 'INTERMEDIARY_OR_RESEARCHER',
      needUrgency: 'SHORT_TERM_3_6M',
      useCase: 'END_USER_LIVING',
    };

    const result = evaluateManRule(input);

    expect(result.ok).toBe(true);
    expect(result.data?.pillarsConfirmed).toBe(2);
    expect(result.data?.routingGate).toBe('MQL_NURTURE_QUALIFY');
    expect(result.data?.targetSlaMinutes).toBe(240);
  });

  it('routes 0-1/3 MAN leads to AUTOMATED_RETARGET_POOL', () => {
    const input: ManQualificationInput = {
      leadId: 'LEAD-003',
      budgetAed: 500_000,
      fundingType: 'UNKNOWN',
      hasProofOfFunds: false,
      authorityLevel: 'UNKNOWN',
      needUrgency: 'LONG_TERM_6M_PLUS',
      useCase: 'UNSPECIFIED',
    };

    const result = evaluateManRule(input);

    expect(result.ok).toBe(true);
    expect(result.data?.pillarsConfirmed).toBe(0);
    expect(result.data?.routingGate).toBe('AUTOMATED_RETARGET_POOL');
    expect(result.data?.targetSlaMinutes).toBe(1440);
  });

  it('returns INVALID_INPUT for empty leadId or negative budget', () => {
    const result = evaluateManRule({
      leadId: '   ',
      budgetAed: -100,
      fundingType: 'CASH',
      hasProofOfFunds: false,
      authorityLevel: 'SOLE_DECISION_MAKER',
      needUrgency: 'IMMEDIATE_0_3M',
      useCase: 'GOLDEN_VISA',
    });

    expect(result.ok).toBe(false);
    expect(result.status).toBe('INVALID_INPUT');
    expect(result.error).toBeDefined();
  });
});
