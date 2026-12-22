/**
 * Contract Generator Page — Functional Logic Layer (12-Way Wilkes Architecture)
 * Pure stateless transformations with zero side effects.
 */

import { CONTRACT_CURRENCY_CODE, CONTRACT_PAGE_COPY } from './ContractGeneratorPage.constants';
import type {
  ContractCustomizations,
  ContractGenStep,
  ContractStepDescriptor,
  ContractStepViewModel,
  GeneratedContract,
  OfferPayload,
} from './ContractGeneratorPage.types';

export const formatOfferAmountAed = (amount?: number): string => {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return `${CONTRACT_CURRENCY_CODE} 0`;
  }
  return `${CONTRACT_CURRENCY_CODE} ${new Intl.NumberFormat('en-AE').format(amount)}`;
};

export const formatOfferDate = (iso?: string): string => {
  if (!iso) return CONTRACT_PAGE_COPY.UNSPECIFIED_VALUE;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return CONTRACT_PAGE_COPY.UNSPECIFIED_VALUE;
  return parsed.toLocaleDateString('en-AE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const normalizeOfferPayload = (
  raw: ({ data?: OfferPayload } & Partial<OfferPayload>) | null | undefined
): OfferPayload | null => {
  if (!raw) return null;
  const candidate = raw.data ?? raw;
  if (!candidate || typeof candidate !== 'object' || !candidate.id) {
    return null;
  }
  return candidate as OfferPayload;
};

export const deriveStepStates = (
  steps: readonly ContractStepDescriptor[],
  currentStep: ContractGenStep
): ContractStepViewModel[] => {
  const activeIndex = Math.max(
    0,
    steps.findIndex(step => step.id === currentStep)
  );
  return steps.map((step, index) => ({
    ...step,
    state: index < activeIndex ? 'completed' : index === activeIndex ? 'current' : 'upcoming',
  }));
};

export const isStepAccessible = (
  targetStep: ContractGenStep,
  contract: GeneratedContract | null
): boolean => {
  if (targetStep === 'preview') return true;
  return contract !== null;
};

export const buildGenerateContractPayload = (
  companyName: string,
  customizations: ContractCustomizations
): Record<string, unknown> => {
  const payload: Record<string, unknown> = { companyName };
  const trimmedAddenda = Object.entries(customizations).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      const cleaned = typeof value === 'string' ? value.trim() : '';
      if (cleaned) acc[key] = cleaned;
      return acc;
    },
    {}
  );
  if (Object.keys(trimmedAddenda).length > 0) {
    payload.customizations = trimmedAddenda;
  }
  return payload;
};

export const countPopulatedAddenda = (customizations: ContractCustomizations): number =>
  Object.values(customizations).filter(value => value.trim().length > 0).length;
