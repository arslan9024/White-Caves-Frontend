import { LOSS_PROOF_SPEND_CONSTANTS } from './lossProofSpendGuard.constants';
import type {
  ExpenseLedgerEntry,
  SpendGuardEvaluation,
  SpendGuardInput,
} from './lossProofSpendGuard.types';

/**
 * Computes total annual and monthly amortized burn from Elena's expense ledger.
 */
export function summarizeExpenseLedger(entries: readonly ExpenseLedgerEntry[]): {
  readonly totalAnnualAED: number;
  readonly totalMonthlyAED: number;
} {
  const totalAnnualAED = entries.reduce((sum, entry) => sum + entry.annualAED, 0);
  const totalMonthlyAED = Number(
    (totalAnnualAED / LOSS_PROOF_SPEND_CONSTANTS.MONTHS_PER_YEAR).toFixed(2)
  );
  return { totalAnnualAED, totalMonthlyAED };
}

/**
 * Evaluates whether proposed/current spend passes Theodora's fail-closed loss-proof gates.
 */
export function evaluateLossProofSpend(input: SpendGuardInput): SpendGuardEvaluation {
  const vatReserveAED = Number(
    (input.grossRevenueAED * LOSS_PROOF_SPEND_CONSTANTS.UAE_VAT_RATE).toFixed(2)
  );
  const corpTaxReserveAED = Number(
    (input.grossRevenueAED * LOSS_PROOF_SPEND_CONSTANTS.UAE_CORP_TAX_RATE).toFixed(2)
  );
  const netMarginAED = Number(
    (
      input.grossRevenueAED -
      (input.agentCommissionAED + vatReserveAED + corpTaxReserveAED + input.totalSpendAED)
    ).toFixed(2)
  );

  const roas =
    input.totalSpendAED > 0
      ? Number((input.attributedRevenueAED / input.totalSpendAED).toFixed(2))
      : 0;

  const maxAllowedSpendAED = Number(
    Math.min(
      input.approvedBudgetAED,
      input.confirmedCollectedCashflowAED * LOSS_PROOF_SPEND_CONSTANTS.SAFE_SPEND_CASHFLOW_RATIO
    ).toFixed(2)
  );

  const breachedGates: string[] = [];
  if (netMarginAED <= input.minimumProfitBufferAED) {
    breachedGates.push('NET_CONTRIBUTION_MARGIN_FLOOR');
  }
  if (input.totalSpendAED > 0 && roas < LOSS_PROOF_SPEND_CONSTANTS.MIN_ROAS_FLOOR) {
    breachedGates.push('STRICT_ROAS_FLOOR');
  }
  if (input.totalSpendAED > maxAllowedSpendAED) {
    breachedGates.push('ZERO_LOSS_CASHFLOW_CEILING');
  }

  const status: SpendGuardEvaluation['status'] =
    netMarginAED <= 0 ? 'FROZEN' : breachedGates.length > 0 ? 'THROTTLED' : 'APPROVED';

  return {
    ok: breachedGates.length === 0,
    status,
    netMarginAED,
    vatReserveAED,
    corpTaxReserveAED,
    roas,
    maxAllowedSpendAED,
    breachedGates,
  };
}
