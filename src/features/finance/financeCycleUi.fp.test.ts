// src/features/finance/financeCycleUi.fp.test.ts
import { describe, expect, it } from 'vitest';
import {
  formatFilsToAed,
  getWpsReadinessLabel,
  getZohoReceiptStatusPill,
} from './financeCycleUi.fp';

describe('financeCycleUi.fp', () => {
  it('formats integer fils to AED string', () => {
    expect(formatFilsToAed(105000)).toBe('AED 1,050.00');
  });

  it('derives Zoho receipt status pill and WPS readiness label', () => {
    expect(getZohoReceiptStatusPill(false, false).label).toBe('Invoice Pending');
    expect(getZohoReceiptStatusPill(true, false).label).toBe('Awaiting Client Receipt');
    expect(getZohoReceiptStatusPill(true, true).label).toBe('Zoho Receipt Cleared');

    expect(
      getWpsReadinessLabel({
        grossCommissionFils: 100_000,
        vatFils: 5_000,
        agentPayoutFils: 50_000,
        zohoInvoiceIssued: true,
        zohoReceiptCleared: false,
        wpsBatchReady: false,
      })
    ).toContain('Locked');
  });
});
