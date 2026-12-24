export type DocumentCategory = 'spa' | 'ejari' | 'oqood' | 'kyc' | 'receipt';

export type DocumentVerificationStatus = 'verified' | 'pending_review' | 'expired';

export interface VaultDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  status: DocumentVerificationStatus;
  fileType: 'PDF' | 'ZIP' | 'PNG';
  sizeLabel: string;
  uploadedAt: string;
  referenceCode: string;
  propertyName: string;
}
