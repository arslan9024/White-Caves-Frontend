import { CAPTAIN_API_ENDPOINTS } from '../../components/hunter/captainPortal.constants';
import { CAPTAIN_API_ROUTES } from './captain.constants';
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
  return requestJson<CaptainDashboardResponse>(CAPTAIN_API_ROUTES.DASHBOARD);
}

export function verifyFiveKeyUnlock(payload: FiveKeyUnlockRequest): Promise<FiveKeyUnlockResponse> {
  return requestJson<FiveKeyUnlockResponse>(CAPTAIN_API_ROUTES.VERIFY_UNLOCK, {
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
  return requestJson(CAPTAIN_API_ROUTES.leadAvailability(leadId), {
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
  return requestJson<CaptainDashboardResponse>(CAPTAIN_API_ROUTES.PROFILE, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}
