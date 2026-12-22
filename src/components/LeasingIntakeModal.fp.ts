export type Step = 1 | 2 | 3 | 4;
export type EjariStatus = 'Pending' | 'Registered' | 'Expired' | 'Cancelled';
export type ChequeCount = 1 | 2 | 4 | 6 | 12;

export const EJARI_STATUSES: readonly EjariStatus[] = [
  'Pending',
  'Registered',
  'Expired',
  'Cancelled',
];
export const CHEQUE_COUNTS: readonly ChequeCount[] = [1, 2, 4, 6, 12];
export const STEPS: readonly { number: Step; label: string }[] = [
  { number: 1, label: 'Lease Details' },
  { number: 2, label: 'Ejari' },
  { number: 3, label: 'PDC Schedule' },
  { number: 4, label: 'Review' },
];

export function parseEjariStatus(value: string): EjariStatus {
  return EJARI_STATUSES.find(status => status === value) ?? 'Pending';
}

export function parseChequeCount(value: string): ChequeCount {
  const numeric = Number(value);
  return CHEQUE_COUNTS.find(count => count === numeric) ?? 1;
}

export function getNextStep(current: Step): Step {
  if (current === 1) return 2;
  if (current === 2) return 3;
  return 4;
}

export function getPrevStep(current: Step): Step {
  if (current === 4) return 3;
  if (current === 3) return 2;
  return 1;
}

export interface ValidationFields {
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: string;
  depositAmount: string;
  ejariNumber: string;
  pdcScheduleLength: number;
}

export function validateStep(currentStep: Step, fields: ValidationFields): string | null {
  if (currentStep === 1) {
    if (!fields.propertyId.trim()) return 'Property ID is required.';
    if (!fields.tenantId.trim()) return 'Tenant ID is required.';
    if (!fields.startDate) return 'Start Date is required.';
    if (!fields.endDate) return 'End Date is required.';

    const startMs = Date.parse(fields.startDate);
    const endMs = Date.parse(fields.endDate);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      return 'End Date must be after Start Date.';
    }

    const rent = Number(fields.monthlyRent);
    if (!fields.monthlyRent.trim() || !Number.isFinite(rent) || rent <= 0) {
      return 'Monthly Rent must be greater than 0 AED.';
    }

    const deposit = Number(fields.depositAmount);
    if (!fields.depositAmount.trim() || !Number.isFinite(deposit) || deposit < 0) {
      return 'Deposit Amount must be 0 or greater.';
    }
  }

  if (currentStep === 2 && !fields.ejariNumber.trim()) {
    return 'Ejari Number is required.';
  }

  if (currentStep === 3 && fields.pdcScheduleLength === 0) {
    return 'Please generate the PDC cheque schedule before continuing.';
  }

  return null;
}

export interface SummaryItemInput {
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: string;
  depositAmount: string;
  ejariNumber: string;
  ejariStatus: EjariStatus;
  frequencyLabel: string;
  pdcCount: number;
}

export function buildSummaryItems(input: SummaryItemInput) {
  return [
    { term: 'Property ID', value: input.propertyId.trim() || '—' },
    { term: 'Tenant ID', value: input.tenantId.trim() || '—' },
    { term: 'Start Date', value: input.startDate || '—' },
    { term: 'End Date', value: input.endDate || '—' },
    { term: 'Monthly Rent', value: `AED ${Number(input.monthlyRent || 0).toLocaleString()}` },
    { term: 'Deposit Amount', value: `AED ${Number(input.depositAmount || 0).toLocaleString()}` },
    { term: 'Ejari Number', value: input.ejariNumber.trim() || '—' },
    { term: 'Ejari Status', value: input.ejariStatus },
    { term: 'Payment Frequency', value: input.frequencyLabel },
    { term: 'PDC Installments', value: `${input.pdcCount} cheque(s)` },
  ];
}
