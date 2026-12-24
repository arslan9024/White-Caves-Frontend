export type ExpenseCategory =
  | 'Licensing & Gov Fees'
  | 'Facilities & Lease'
  | 'PRO, Visas & RERA Licensing'
  | 'Portals & Marketing'
  | 'Banking & Treasury'
  | 'Tax & Compliance'
  | 'Travel & Operations'
  | 'Telecom & Utilities';

export type BillingCycle = 'yearly' | 'monthly' | 'biennial_14000_amortized';

export interface ExpenseLedgerEntry {
  readonly id: string;
  readonly name: string;
  readonly category: ExpenseCategory;
  readonly annualAED: number;
  readonly monthlyAED: number;
  readonly billingCycle: BillingCycle;
}

export interface SpendGuardInput {
  readonly grossRevenueAED: number;
  readonly agentCommissionAED: number;
  readonly totalSpendAED: number;
  readonly attributedRevenueAED: number;
  readonly approvedBudgetAED: number;
  readonly confirmedCollectedCashflowAED: number;
  readonly minimumProfitBufferAED: number;
}

export interface SpendGuardEvaluation {
  readonly ok: boolean;
  readonly status: 'APPROVED' | 'THROTTLED' | 'FROZEN';
  readonly netMarginAED: number;
  readonly vatReserveAED: number;
  readonly corpTaxReserveAED: number;
  readonly roas: number;
  readonly maxAllowedSpendAED: number;
  readonly breachedGates: readonly string[];
}
