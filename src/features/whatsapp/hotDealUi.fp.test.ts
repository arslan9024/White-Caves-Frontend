import { describe, it, expect } from 'vitest';
import { computeDocumentChecklistProgress, formatOfferSummaryBadge } from './hotDealUi.fp';

describe('hotDealUi.fp', () => {
  it('formats offer summary badge with AED, cheques, and target date', () => {
    expect(
      formatOfferSummaryBadge({
        askingOrOfferAed: 120000,
        chequeCount: 4,
        targetDateText: '01/02/2027',
      })
    ).toBe('AED 120,000 · 4 Cheques · 01/02/2027');

    expect(
      formatOfferSummaryBadge({
        askingOrOfferAed: null,
        chequeCount: null,
        targetDateText: null,
      })
    ).toBe('Awaiting AED / Cheque Terms');
  });

  it('computes document checklist progress for LANDLORD', () => {
    const progress = computeDocumentChecklistProgress(
      [
        {
          docType: 'TITLE_DEED',
          maskedFilename: 'title_deed.pdf',
          mimeType: 'application/pdf',
          receivedAtIso: '2026-12-14T16:00:00.000Z',
        },
      ],
      'LANDLORD'
    );
    expect(progress.completed).toBe(1);
    expect(progress.total).toBe(2);
    expect(progress.missingLabels).toEqual(['Emirates ID / Passport']);
  });
});
