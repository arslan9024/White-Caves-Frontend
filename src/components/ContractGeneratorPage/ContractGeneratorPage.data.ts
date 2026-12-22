/**
 * Contract Generator Page — Data Layer (12-Way Wilkes Architecture)
 * Static wizard step definitions and addenda field descriptors.
 */

import type {
  AddendaFieldConfig,
  ContractCustomizations,
  ContractStepDescriptor,
} from './ContractGeneratorPage.types';

export const CONTRACT_GEN_STEPS: readonly ContractStepDescriptor[] = [
  {
    id: 'preview',
    order: 1,
    label: '1. Offer Review',
    description: 'Verify buyer, seller, property, and AED offer parameters.',
  },
  {
    id: 'review',
    order: 2,
    label: '2. Contract Clauses',
    description: 'Inspect compiled DLD Form F terms and reference number.',
  },
  {
    id: 'customize',
    order: 3,
    label: '3. Special Addenda',
    description: 'Record special conditions, payment schedule, and handover notes.',
  },
  {
    id: 'ready',
    order: 4,
    label: '4. Ready for Sign',
    description: 'Confirm final packet readiness for DLD signature dispatch.',
  },
] as const;

export const DEFAULT_CONTRACT_CUSTOMIZATIONS: ContractCustomizations = {
  specialConditions: '',
  paymentSchedule: '',
  handoverNotes: '',
};

export const CONTRACT_ADDENDA_FIELDS: readonly AddendaFieldConfig[] = [
  {
    key: 'specialConditions',
    label: 'Special Conditions (Clause 12)',
    placeholder: 'e.g. Subject to NOC clearance from master developer within 14 business days',
    hint: 'Appended as numbered special conditions on Form F.',
    multiline: true,
  },
  {
    key: 'paymentSchedule',
    label: 'Manager Cheque / Escrow Schedule',
    placeholder: 'e.g. 10% security deposit on signing, 90% on DLD trustee transfer',
    hint: 'Specify deposit percentage and transfer settlement split.',
  },
  {
    key: 'handoverNotes',
    label: 'Vacancy & Handover Notes',
    placeholder: 'e.g. Vacant on transfer with all access cards and DEWA clearance',
    hint: 'Clarifies possession status and utility clearance obligations.',
  },
] as const;
