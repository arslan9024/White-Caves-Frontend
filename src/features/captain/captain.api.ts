import { CAPTAIN_API_ENDPOINTS } from '../../components/hunter/captainPortal.constants';
import type {
  CaptainDashboardResponse,
  CaptainLeadAvailability,
  CaptainMarketSegment,
  ClaimCaptainLeadOwnerPayload,
  ClaimCaptainLeadResponse,
  FiveKeyUnlockRequest,
  FiveKeyUnlockResponse,
} from './captain.types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  const data = (await res.json()) as T & { message?: string; error?: string };
  if (!res.ok && res.status !== 400) {
    throw new Error(data.message ?? data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export function fetchCaptainDashboard(): Promise<CaptainDashboardResponse> {
  return requestJson<CaptainDashboardResponse>('/api/captain/dashboard');
}

export function verifyFiveKeyUnlock(payload: FiveKeyUnlockRequest): Promise<FiveKeyUnlockResponse> {
  return requestJson<FiveKeyUnlockResponse>('/api/captain/verify-unlock', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function claimCaptainLead(
  owner: ClaimCaptainLeadOwnerPayload,
  assignedTo = 'Mr. Jerry'
): Promise<ClaimCaptainLeadResponse> {
  return requestJson<ClaimCaptainLeadResponse>(CAPTAIN_API_ENDPOINTS.CLAIM_LEAD, {
    method: 'POST',
    body: JSON.stringify({ owner, assignedTo }),
  });
}

export function updateCaptainLeadAvailability(
  leadId: string,
  availability: CaptainLeadAvailability,
  marketSegment?: CaptainMarketSegment
): Promise<{
  ok?: boolean;
  lead: { id: string; status: string; leadType?: string; marketSegment?: string };
  routing: { supervisorName: string | null; supervisorCode?: string | null };
}> {
  return requestJson(`/api/captain/leads/${encodeURIComponent(leadId)}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({
      availability,
      ...(marketSegment ? { marketSegment } : {}),
    }),
  });
}

export function updateCaptainProfile(patch: {
  name?: string;
  whatsappContact?: string;
  bio?: string;
  activeClusters?: string[];
}): Promise<CaptainDashboardResponse> {
  return requestJson<CaptainDashboardResponse>('/api/captain/profile', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}
