// src/features/finance/financeCycleUi.fp.ts (< 350 lines | AEG-042 & AEG-046)

export interface FinanceCycleUiSnapshot {
  readonly grossCommissionFils: number;
  readonly vatFils: number;
  readonly agentPayoutFils: number;
  readonly zohoInvoiceIssued: boolean;
  readonly zohoReceiptCleared: boolean;
  readonly wpsBatchReady: boolean;
}

export function formatFilsToAed(fils: number): string {
  const safeFils = Number.isFinite(fils) ? fils : 0;
  return `AED ${(safeFils / 100).toLocaleString('en-AE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getZohoReceiptStatusPill(
  zohoInvoiceIssued: boolean,
  zohoReceiptCleared: boolean
): { readonly label: string; readonly tone: 'slate' | 'amber' | 'emerald' } {
  if (zohoReceiptCleared) {
    return { label: 'Zoho Receipt Cleared', tone: 'emerald' };
  }
  if (zohoInvoiceIssued) {
    return { label: 'Awaiting Client Receipt', tone: 'amber' };
  }
  return { label: 'Invoice Pending', tone: 'slate' };
}

export function getWpsReadinessLabel(snapshot: FinanceCycleUiSnapshot): string {
  if (!snapshot.zohoReceiptCleared) {
    return 'Locked until Zoho client receipt clears';
  }
  return snapshot.wpsBatchReady
    ? 'Queued for Al Ansari WPS .SIF'
    : 'Commission unlocked — ready for WPS batch';
}
