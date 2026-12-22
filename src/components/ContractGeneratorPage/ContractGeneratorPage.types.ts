/**
 * Contract Generator Page — Types Layer (12-Way Wilkes Architecture)
 * Strict typing for offer payloads, generated contracts, addenda, and typed action results.
 */

export type ContractGenStep = 'preview' | 'review' | 'customize' | 'ready';

export type StepVisualState = 'completed' | 'current' | 'upcoming';

export interface ContractStepDescriptor {
  readonly id: ContractGenStep;
  readonly order: number;
  readonly label: string;
  readonly description: string;
}

export interface ContractStepViewModel extends ContractStepDescriptor {
  readonly state: StepVisualState;
}

export interface OfferPayload {
  id: string;
  offerAmount: number;
  propertyTitle?: string;
  propertyAddress?: string;
  buyerName?: string;
  sellerName?: string;
  createdAt?: string;
}

export interface GeneratedContract {
  id: string;
  contractNumber: string;
  templateType: string;
  offerId: string;
  htmlContent?: string;
  status: string;
  downloadUrl?: string;
}

export interface ContractCustomizations {
  specialConditions: string;
  paymentSchedule: string;
  handoverNotes: string;
}

export type AddendaFieldKey = keyof ContractCustomizations;

export interface AddendaFieldConfig {
  readonly key: AddendaFieldKey;
  readonly label: string;
  readonly placeholder: string;
  readonly hint: string;
  readonly multiline?: boolean;
}

export interface ContractServiceResult<T> {
  readonly ok: boolean;
  readonly status: string;
  readonly data?: T;
  readonly error?: string;
}
