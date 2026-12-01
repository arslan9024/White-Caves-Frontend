/**
 * Pure FP Zoho Books CSV/JSON Commission Reconciliation (Fix 87)
 * Zero I/O imports (AEG-046).
 */

export interface CommissionLedgerRow {
  dealNumber: string;
  agentName: string;
  grossCommissionAed: number;
  vatAed: number;
  status: 'PENDING' | 'RECONCILED';
}

export function reconcileZohoCommissions(rows: readonly CommissionLedgerRow[]): {
  totalGrossAed: number;
  totalVatAed: number;
  reconciledCount: number;
  jsonExport: string;
  csvExport: string;
} {
  let totalGrossAed = 0;
  let totalVatAed = 0;
  let reconciledCount = 0;

  for (const r of rows) {
    totalGrossAed += r.grossCommissionAed;
    totalVatAed += r.vatAed;
    if (r.status === 'RECONCILED') reconciledCount += 1;
  }

  const header = 'dealNumber,agentName,grossCommissionAed,vatAed,status';
  const lines = rows.map(
    r => `${r.dealNumber},"${r.agentName}",${r.grossCommissionAed},${r.vatAed},${r.status}`
  );

  return {
    totalGrossAed: Number(totalGrossAed.toFixed(2)),
    totalVatAed: Number(totalVatAed.toFixed(2)),
    reconciledCount,
    jsonExport: JSON.stringify(rows, null, 2),
    csvExport: [header, ...lines].join('\n'),
  };
}
