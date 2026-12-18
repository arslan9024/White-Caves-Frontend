/**
 * hrOffers.api.ts — Typed API Client for Floor 3 HR Job Offers
 */

import { authFetch } from '../../utils/authFetch';
import type {
  CommissionCalculationMode,
  CommissionSlabSimulationResult,
  CommissionSlabTier,
} from '../../../shared/contracts/commissionSlab.fp';
import { HR_OFFERS_API_BASE } from './hrOffers.constants';
import type { JobOfferFormValues, JobOfferRecord, OfferTransitionAction } from './hrOffers.types';

async function parseJson<T>(res: Response): Promise<T> {
  const payload = (await res.json()) as { success?: boolean; data?: T; error?: string };
  if (!res.ok || payload.success === false) {
    throw new Error(payload.error || `Request failed with status ${res.status}`);
  }
  return payload.data as T;
}

export async function fetchJobOffers(status?: string): Promise<JobOfferRecord[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await authFetch(`${HR_OFFERS_API_BASE}${query}`);
  return parseJson<JobOfferRecord[]>(res);
}

export async function createJobOfferDraft(values: JobOfferFormValues): Promise<JobOfferRecord> {
  const res = await authFetch(HR_OFFERS_API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  return parseJson<JobOfferRecord>(res);
}

export async function transitionJobOffer(
  id: string,
  action: OfferTransitionAction
): Promise<{ offer: JobOfferRecord }> {
  const res = await authFetch(`${HR_OFFERS_API_BASE}/${encodeURIComponent(id)}/transition`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  return parseJson<{ offer: JobOfferRecord }>(res);
}

export async function renderOfferPreviewApi(
  values: Partial<JobOfferFormValues>
): Promise<{ html: string; text: string }> {
  const res = await authFetch(`${HR_OFFERS_API_BASE}/render-preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  return parseJson<{ html: string; text: string }>(res);
}

export async function simulateCommissionApi(input: {
  grossGciAed: number;
  mode: CommissionCalculationMode;
  commissionSlabs: readonly CommissionSlabTier[];
}): Promise<CommissionSlabSimulationResult> {
  const res = await authFetch(`${HR_OFFERS_API_BASE}/simulate-commission`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<CommissionSlabSimulationResult>(res);
}

export function getOfferPdfUrl(id: string): string {
  return `${HR_OFFERS_API_BASE}/${encodeURIComponent(id)}/pdf`;
}
