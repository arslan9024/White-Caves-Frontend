import { describe, expect, it } from 'vitest';
import { ELENA_EXPENSE_BASELINE_AED } from './lossProofSpendGuard.data';
import { evaluateLossProofSpend, summarizeExpenseLedger } from './lossProofSpendGuard.fp';

describe('lossProofSpendGuard', () => {
  it('summarizes Elena baseline expenses accurately', () => {
    const summary = summarizeExpenseLedger(ELENA_EXPENSE_BASELINE_AED);
    expect(summary.totalAnnualAED).toBe(119600);
    expect(summary.totalMonthlyAED).toBe(9966.67);
  });

  it('approves healthy spend above ROAS and margin floors', () => {
    const result = evaluateLossProofSpend({
      grossRevenueAED: 100000,
      agentCommissionAED: 20000,
      totalSpendAED: 10000,
      attributedRevenueAED: 40000,
      approvedBudgetAED: 25000,
      confirmedCollectedCashflowAED: 100000,
      minimumProfitBufferAED: 15000,
    });

    expect(result.ok).toBe(true);
    expect(result.status).toBe('APPROVED');
    expect(result.roas).toBe(4);
    expect(result.breachedGates).toEqual([]);
  });

  it('freezes spend when net margin drops to or below zero', () => {
    const result = evaluateLossProofSpend({
      grossRevenueAED: 20000,
      agentCommissionAED: 10000,
      totalSpendAED: 15000,
      attributedRevenueAED: 20000,
      approvedBudgetAED: 20000,
      confirmedCollectedCashflowAED: 20000,
      minimumProfitBufferAED: 5000,
    });

    expect(result.ok).toBe(false);
    expect(result.status).toBe('FROZEN');
    expect(result.breachedGates).toContain('NET_CONTRIBUTION_MARGIN_FLOOR');
    expect(result.breachedGates).toContain('STRICT_ROAS_FLOOR');
    expect(result.breachedGates).toContain('ZERO_LOSS_CASHFLOW_CEILING');
  });
});
