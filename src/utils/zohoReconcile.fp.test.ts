import { describe, it, expect } from 'vitest';
import { reconcileZohoCommissions } from './zohoReconcile.fp';

describe('Phase 3 (Fixes 83-93) — Zoho Commission Reconciliation', () => {
  it('reconciles gross commission, 5% VAT, CSV and JSON exports', () => {
    const res = reconcileZohoCommissions([
      {
        dealNumber: 'WC-2026-01',
        agentName: 'Linda',
        grossCommissionAed: 5000,
        vatAed: 250,
        status: 'RECONCILED',
      },
      {
        dealNumber: 'WC-2026-02',
        agentName: 'Nadia',
        grossCommissionAed: 3000,
        vatAed: 150,
        status: 'PENDING',
      },
    ]);
    expect(res.totalGrossAed).toBe(8000);
    expect(res.totalVatAed).toBe(400);
    expect(res.reconciledCount).toBe(1);
    expect(res.csvExport).toContain('WC-2026-01');
  });
});
