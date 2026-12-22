/**
 * Contract Generator Page — Constants Layer (12-Way Wilkes Architecture)
 * Single source of truth for API endpoints, company identity, labels, and copy.
 */

export const CONTRACT_COMPANY_NAME = 'White Caves Real Estate LLC';
export const CONTRACT_CURRENCY_CODE = 'AED';
export const CONTRACT_COPY_RESET_MS = 2500;

export const CONTRACT_API_ENDPOINTS = {
  fetchOffer: (offerId: string): string => `/api/offers/${encodeURIComponent(offerId)}`,
  generateFromOffer: (offerId: string): string =>
    `/api/contract-generator/from-offer/${encodeURIComponent(offerId)}`,
} as const;

export const CONTRACT_RESULT_STATUS = {
  FETCHED: 'FETCHED',
  GENERATED: 'GENERATED',
  MISSING_OFFER_ID: 'MISSING_OFFER_ID',
  FETCH_FAILED: 'FETCH_FAILED',
  GENERATE_FAILED: 'GENERATE_FAILED',
} as const;

export const CONTRACT_PAGE_COPY = {
  PAGE_TITLE: 'DLD Form F Contract Generator',
  PAGE_SUBTITLE:
    'Compile verified offer terms into a RERA-compliant Dubai Land Department Form F agreement.',
  STEPPER_ARIA_LABEL: 'Contract generation workflow',
  OFFER_SUMMARY_TITLE: 'Verified Offer Parameters',
  OFFER_AMOUNT_LABEL: 'Offer Amount',
  PROPERTY_TARGET_LABEL: 'Property Target',
  PROPERTY_ADDRESS_LABEL: 'Location',
  BUYER_LABEL: 'Buyer',
  SELLER_LABEL: 'Seller',
  OFFER_DATE_LABEL: 'Offer Date',
  UNSPECIFIED_VALUE: '—',
  UNNAMED_PROPERTY: 'Untitled Property',
  EMPTY_OFFER_TITLE: 'No active offer selected',
  EMPTY_OFFER_DESCRIPTION:
    'Select an approved offer from Offers Management to verify terms and compile Form F.',
  GENERATE_CTA: 'Generate Official DLD Contract Form F',
  GENERATING_CTA: 'Compiling DLD Contract...',
  REGENERATE_CTA: 'Recompile Form F Contract',
  CONTRACT_PREVIEW_TITLE: 'Official DLD Contract Preview',
  CONTRACT_PREVIEW_EMPTY_TITLE: 'No compiled contract yet',
  CONTRACT_PREVIEW_EMPTY_HINT:
    'Verify the offer parameters above and generate Form F to inspect statutory clauses.',
  DEFAULT_CLAUSE_FALLBACK: 'Dubai Land Department official tenancy / sales terms verified.',
  COPY_CLAUSES_CTA: 'Copy Clauses',
  COPIED_CLAUSES_CTA: 'Copied',
  DOWNLOAD_PDF_CTA: 'Download PDF',
  PROCEED_ADDENDA_CTA: 'Customize Special Addenda',
  ADDENDA_TITLE: 'Special Addenda & Handover Terms',
  ADDENDA_SUBTITLE:
    'Append transaction-specific conditions before finalizing the Form F signature packet.',
  BACK_TO_PREVIEW_CTA: 'Back to Clauses',
  FINALIZE_READY_CTA: 'Continue to Signature Readiness',
  READY_TITLE: 'Form F Signature Packet Ready',
  READY_SUBTITLE:
    'All mandatory offer parameters and custom addenda are compiled and ready for execution.',
  BACK_TO_ADDENDA_CTA: 'Edit Addenda',
  ERROR_OFFER_LOAD_TITLE: 'Unable to load offer',
  ERROR_GENERATE_TITLE: 'Contract compilation failed',
  RETRY_CTA: 'Retry',
  DISMISS_CTA: 'Dismiss',
  LOADING_OFFER_ARIA: 'Loading verified offer details',
  FETCH_ERROR_FALLBACK: 'Unable to load offer details. Check your connection and retry.',
  GENERATE_ERROR_FALLBACK: 'Unable to compile DLD contract. Verify offer fields and retry.',
  MISSING_OFFER_ERROR: 'Offer identifier is required to compile a contract.',
} as const;
