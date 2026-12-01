export const DLD_WIZARD_STEPS = [
  'Select Unit & Tenant',
  'Verify Emirates ID / KYC',
  'Verify Title Deed / Form A',
  'Configure 1–4 PDC Cheques',
  'Set Security Deposit (5%)',
  'Validate Trakheesi Permit',
  'Confirm Ejari Term Dates',
  'Add Utility / DEWA Clauses',
  'Landlord & Tenant Sign-Off',
  'Calculate Agency Commission + 5% VAT',
  'Preview DLD Tenancy Contract',
  'Stamp & Issue Ejari PDF',
] as const;

export function getNextStep(current: number): number {
  return Math.min(DLD_WIZARD_STEPS.length - 1, current + 1);
}

export function getPrevStep(current: number): number {
  return Math.max(0, current - 1);
}
