/**
 * @file featureBridge.fp.ts
 * @description Pure FP helpers for validating and normalizing AEG-112 Feature Bridge tickets.
 */

import type {
  FeatureBridgeListResponse,
  SubmitFeatureTicketPayload,
  ZoeFeatureTicket,
} from './featureBridge.types';

export function extractFeatureBridgeTickets(
  response: FeatureBridgeListResponse | null | undefined
): readonly ZoeFeatureTicket[] {
  return response?.data?.tickets ?? [];
}

export function validateFeatureBridgeForm(
  submittedByZoeId: string,
  departmentCode: string,
  bottleneckSummary: string,
  revenueImpactInput: string
):
  | { readonly ok: true; readonly payload: SubmitFeatureTicketPayload }
  | { readonly ok: false; readonly error: string } {
  const zoeId = submittedByZoeId.trim();
  const dept = departmentCode.trim().toUpperCase();
  const summary = bottleneckSummary.trim();
  const revenueImpactAed = Number(revenueImpactInput || 0);

  if (!zoeId) return { ok: false, error: 'Zoe operator ID is required.' };
  if (!dept) return { ok: false, error: 'Department code is required.' };
  if (summary.length < 8) {
    return { ok: false, error: 'Bottleneck summary must be at least 8 characters.' };
  }
  if (!Number.isFinite(revenueImpactAed) || revenueImpactAed < 0) {
    return { ok: false, error: 'Revenue impact (AED) must be 0 or greater.' };
  }

  return {
    ok: true,
    payload: {
      submittedByZoeId: zoeId,
      departmentCode: dept,
      bottleneckSummary: summary,
      revenueImpactAed,
    },
  };
}
