// src/features/whatsapp/hotDealUi.fp.ts (< 350 lines | AEG-042 & AEG-046)
export type DealPartyRole = 'LANDLORD' | 'SELLER' | 'TENANT' | 'BUYER';

export type KycDocumentType =
  | 'EMIRATES_ID'
  | 'PASSPORT'
  | 'TITLE_DEED'
  | 'DLD_FORM_A'
  | 'DLD_FORM_B'
  | 'DLD_FORM_F'
  | 'EJARI_TENANCY'
  | 'OTHER';

export interface ExtractedOfferTerms {
  readonly askingOrOfferAed: number | null;
  readonly chequeCount: number | null;
  readonly targetDateText: string | null;
}

export interface ClassifiedKycDoc {
  readonly docType: KycDocumentType;
  readonly maskedFilename: string;
  readonly mimeType: string;
  readonly receivedAtIso: string;
}

const REQUIRED_DOCS_BY_ROLE: Record<DealPartyRole, readonly { type: KycDocumentType; label: string }[]> = {
  LANDLORD: [
    { type: 'TITLE_DEED', label: 'Title Deed' },
    { type: 'EMIRATES_ID', label: 'Emirates ID / Passport' },
  ],
  SELLER: [
    { type: 'TITLE_DEED', label: 'Title Deed' },
    { type: 'EMIRATES_ID', label: 'Emirates ID / Passport' },
    { type: 'DLD_FORM_A', label: 'RERA Form A' },
  ],
  TENANT: [
    { type: 'EMIRATES_ID', label: 'Emirates ID / Passport' },
    { type: 'EJARI_TENANCY', label: 'Tenancy Offer' },
  ],
  BUYER: [
    { type: 'EMIRATES_ID', label: 'Emirates ID / Passport' },
    { type: 'DLD_FORM_B', label: 'RERA Form B / F' },
  ],
};

export function formatOfferSummaryBadge(terms: ExtractedOfferTerms): string {
  const parts: string[] = [];
  if (terms.askingOrOfferAed !== null) {
    parts.push(`AED ${terms.askingOrOfferAed.toLocaleString('en-AE')}`);
  }
  if (terms.chequeCount !== null) {
    parts.push(`${terms.chequeCount} ${terms.chequeCount === 1 ? 'Cheque' : 'Cheques'}`);
  }
  if (terms.targetDateText) {
    parts.push(terms.targetDateText);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Awaiting AED / Cheque Terms';
}

export function computeDocumentChecklistProgress(
  docs: readonly ClassifiedKycDoc[],
  role: DealPartyRole
): { completed: number; total: number; missingLabels: string[] } {
  const required = REQUIRED_DOCS_BY_ROLE[role];
  const receivedTypes = new Set(docs.map((d) => d.docType));
  const missingLabels: string[] = [];

  for (const item of required) {
    const satisfied =
      item.type === 'EMIRATES_ID'
        ? receivedTypes.has('EMIRATES_ID') || receivedTypes.has('PASSPORT')
        : receivedTypes.has(item.type);
    if (!satisfied) {
      missingLabels.push(item.label);
    }
  }

  return {
    completed: required.length - missingLabels.length,
    total: required.length,
    missingLabels,
  };
}
