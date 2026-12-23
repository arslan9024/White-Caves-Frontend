/**
 * @file src/pages/secondary-sales-agent/secondarySales.service.ts
 * @description API client for Secondary Sales 8-stage deals, 1-9 DLD Trustee checklist, KYC PDF merger, VAT clearance, and legacy board.
 * @compliance AEG-042 (< 350 lines), AEG-047 (typed contracts), TURING-ECOSYSTEM-SYNC-016
 */

import type { SalesBusinessActivity } from '../../../shared/contracts/salesActivity.types';
import { SECONDARY_SALES_API_ROUTES } from '../../../shared/contracts/secondarySales.constants';
import type {
  KycPartyRole,
  PartyContactDetails,
  SecondarySaleDealDto,
  SecondarySaleStage,
  TrusteeChecklistItemNumber,
  TrusteeDispatchPacket,
  TrusteeGateEvaluation,
} from '../../../shared/contracts/secondarySales.types';
import { authFetch, extractApiError } from '../../utils/authFetch';

export interface LegacySalesProperty {
  id: string;
  title: string;
  location: string;
  price?: number;
  inventoryStage?: string;
  [key: string]: unknown;
}

export interface CreateSecondarySaleDealPayload {
  title: string;
  location: string;
  salePriceAed: number;
  businessActivity: SalesBusinessActivity;
  commissionRatePct?: number;
  seller?: PartyContactDetails | null;
  buyer?: PartyContactDetails | null;
}

export interface UpdateChecklistPayload {
  hasPowerOfAttorney?: boolean;
  poaAttested?: boolean;
  requiresValuationReport?: boolean;
  contractFActivated?: boolean;
  contractFReference?: string | null;
  seller?: PartyContactDetails | null;
  buyer?: PartyContactDetails | null;
  poaHolder?: PartyContactDetails | null;
  proposedAppointmentDateIso?: string | null;
  trusteeCenterName?: string | null;
}

export interface ScheduleTrusteePayload {
  proposedAppointmentDateIso: string;
  trusteeCenterName?: string;
}

export interface ScheduleTrusteeResponse {
  deal: SecondarySaleDealDto;
  bypassed?: boolean;
  dispatchPacket?: TrusteeDispatchPacket | null;
  gateEvaluation?: TrusteeGateEvaluation;
}

async function parseJsonSafe<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export const secondarySalesService = {
  async fetchLegacyProperties(): Promise<LegacySalesProperty[]> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.LEGACY_BASE);
    if (!res.ok) {
      return [];
    }
    const json = await parseJsonSafe<{ data?: LegacySalesProperty[] }>(res);
    return Array.isArray(json.data) ? json.data : [];
  },

  async transitionLegacyPropertyStage(id: string, newStage: string): Promise<void> {
    const res = await authFetch(`${SECONDARY_SALES_API_ROUTES.LEGACY_BASE}/${id}/stage`, {
      method: 'PATCH',
      body: JSON.stringify({ newStage }),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to update stage'));
    }
  },

  async listDeals(): Promise<SecondarySaleDealDto[]> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.DEALS_BASE);
    if (!res.ok) {
      return [];
    }
    const json = await parseJsonSafe<{ data?: SecondarySaleDealDto[] }>(res);
    return Array.isArray(json.data) ? json.data : [];
  },

  async createDeal(payload: CreateSecondarySaleDealPayload): Promise<SecondarySaleDealDto> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.DEALS_BASE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to create deal'));
    }
    const json = await parseJsonSafe<{ data: SecondarySaleDealDto }>(res);
    return json.data;
  },

  async updateChecklist(
    dealId: string,
    payload: UpdateChecklistPayload
  ): Promise<SecondarySaleDealDto> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.CHECKLIST_PATCH(dealId), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to update checklist'));
    }
    const json = await parseJsonSafe<{ data: SecondarySaleDealDto }>(res);
    return json.data;
  },

  async uploadChecklistPdf(
    dealId: string,
    itemNumber: TrusteeChecklistItemNumber,
    file: File
  ): Promise<SecondarySaleDealDto> {
    const formData = new FormData();
    formData.append('document', file);
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.CHECKLIST_UPLOAD(dealId, itemNumber), {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to upload PDF'));
    }
    const json = await parseJsonSafe<{ data: SecondarySaleDealDto }>(res);
    return json.data;
  },

  async mergeKycPdf(
    dealId: string,
    partyRole: KycPartyRole,
    passportFile: File,
    emiratesIdFile: File
  ): Promise<SecondarySaleDealDto> {
    const formData = new FormData();
    formData.append('partyRole', partyRole);
    formData.append('passport', passportFile);
    formData.append('emiratesId', emiratesIdFile);
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.KYC_MERGE(dealId), {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to merge KYC PDF'));
    }
    const json = await parseJsonSafe<{ data: SecondarySaleDealDto }>(res);
    return json.data;
  },

  async clearFinance(
    dealId: string,
    payload: { vatInvoiceNumber?: string; vatCleared?: boolean; commissionCleared?: boolean } = {}
  ): Promise<SecondarySaleDealDto> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.CLEAR_FINANCE(dealId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to clear Stage 7 VAT & commission'));
    }
    const json = await parseJsonSafe<{ data: SecondarySaleDealDto }>(res);
    return json.data;
  },

  async scheduleTrustee(
    dealId: string,
    payload: ScheduleTrusteePayload
  ): Promise<ScheduleTrusteeResponse> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.SCHEDULE_TRUSTEE(dealId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to schedule DLD Trustee transfer'));
    }
    const json = await parseJsonSafe<{ data: ScheduleTrusteeResponse | SecondarySaleDealDto }>(res);
    const payloadData = json.data;
    if ('deal' in payloadData) {
      return payloadData;
    }
    return {
      deal: payloadData,
      bypassed: payloadData.businessActivity === 'OFF_PLAN_PRIMARY',
      dispatchPacket: payloadData.dispatchPacket,
      gateEvaluation: payloadData.gateEvaluation,
    };
  },

  async transitionDealStage(
    dealId: string,
    targetStage: SecondarySaleStage
  ): Promise<SecondarySaleDealDto> {
    const res = await authFetch(SECONDARY_SALES_API_ROUTES.TRANSITION(dealId), {
      method: 'POST',
      body: JSON.stringify({ targetStage }),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to transition deal stage'));
    }
    const json = await parseJsonSafe<{ data: SecondarySaleDealDto }>(res);
    return json.data;
  },

  async listOffPlanDeals(): Promise<unknown[]> {
    const res = await authFetch('/api/off-plan-sales/deals');
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to load off-plan deals'));
    }
    const json = await parseJsonSafe<{ deals?: unknown[] }>(res);
    return Array.isArray(json.deals) ? json.deals : [];
  },

  async transitionOffPlanDeal(dealId: string, targetStage: string): Promise<unknown> {
    const res = await authFetch(`/api/off-plan-sales/deals/${encodeURIComponent(dealId)}/transition`, {
      method: 'POST',
      body: JSON.stringify({ targetStage }),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to transition off-plan deal'));
    }
    const json = await parseJsonSafe<{ deal?: unknown }>(res);
    return json.deal;
  },
};
