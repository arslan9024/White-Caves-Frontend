/**
 * hrOffers.api.ts — Typed API Client for Floor 3 HR Job Offers
 */

import { authFetch } from '../../utils/authFetch';
import { HR_OFFERS_API_BASE } from './hrOffers.constants';
import type {
  CandidateTrack,
  EvaluateTrackPayload,
  HrRoleCatalogItem,
  JobOfferFormValues,
  JobOfferRecord,
  OfferTransitionAction,
  TrackEvaluationResult,
} from './hrOffers.types';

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

export function getOfferPdfUrl(id: string): string {
  return `${HR_OFFERS_API_BASE}/${encodeURIComponent(id)}/pdf`;
}

export async function fetchHrOfferRoles(track: CandidateTrack): Promise<HrRoleCatalogItem[]> {
  const res = await authFetch(`${HR_OFFERS_API_BASE}/roles?track=${encodeURIComponent(track)}`);
  const payload = (await res.json()) as {
    ok?: boolean;
    data?: HrRoleCatalogItem[];
    error?: string;
  };
  if (!res.ok || payload.ok === false) {
    throw new Error(payload.error || `Failed to load HR roles (${res.status})`);
  }
  return payload.data ?? [];
}

export async function evaluateCandidateTrack(
  body: EvaluateTrackPayload
): Promise<TrackEvaluationResult> {
  const res = await authFetch(`${HR_OFFERS_API_BASE}/evaluate-track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = (await res.json()) as TrackEvaluationResult & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || `Failed to evaluate candidate track (${res.status})`);
  }
  return payload;
}
