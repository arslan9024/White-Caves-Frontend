import type { DocumentCategory, DocumentVerificationStatus } from './documentVault.types';

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory | 'all', string> = {
  all: 'All Documents',
  spa: 'SPA',
  ejari: 'Ejari',
  oqood: 'Oqood',
  kyc: 'KYC / AML',
  receipt: 'Receipts',
};

export const DOCUMENT_STATUS_BADGES: Record<
  DocumentVerificationStatus,
  { label: string; className: string }
> = {
  verified: {
    label: 'Verified',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  pending_review: {
    label: 'Pending Review',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  expired: {
    label: 'Expired',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
};

export const DOCUMENT_VAULT_COPY = {
  title: 'Unified Document Vault',
  subtitle: 'Typed DLD, Ejari, KYC, and payment records',
  searchPlaceholder: 'Search by title, reference, or property...',
  emptyMessage: 'No documents match the current filter.',
  downloadLabel: 'View / Download',
} as const;
