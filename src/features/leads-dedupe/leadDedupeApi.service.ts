/**
 * leadDedupeApi.service.ts — Fail-closed HTTP service for Lead Deduplication
 * & Quarantine Review endpoints.
 * AEG-042 (< 350 lines) | AEG-046 (OOP service) | AEG-051 (Fail-closed DTOs)
 */

import { authFetch } from '../../utils/authFetch';
import { createLogger } from '../../utils/logger';
import { LEAD_DEDUPE_API_BASE } from './leadDedupe.constants';
import {
  parseDedupeQueueResponse,
  parseMergeClusterResult,
  parseResolveQuarantineResult,
} from './leadDedupe.fp';
import type {
  DedupeQueueResponseDto,
  MergeClusterPayload,
  MergeClusterResultDto,
  ResolveQuarantinePayload,
  ResolveQuarantineResultDto,
} from './leadDedupe.types';

const log = createLogger('LeadDedupeApi');

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: unknown; message?: unknown };
    if (typeof payload.error === 'string' && payload.error.trim()) return payload.error;
    if (typeof payload.message === 'string' && payload.message.trim()) return payload.message;
  } catch (parseErr: unknown) {
    log.warn(`Non-JSON error response (HTTP ${response.status}):`, parseErr);
  }
  return `${fallback} (HTTP ${response.status})`;
}

class LeadDedupeApiService {
  public async fetchDedupeQueue(params: {
    limit: number;
    offset: number;
  }): Promise<DedupeQueueResponseDto> {
    const limit = Math.min(200, Math.max(1, Math.trunc(params.limit)));
    const offset = Math.max(0, Math.trunc(params.offset));
    const response = await authFetch(
      `${LEAD_DEDUPE_API_BASE}/dedupe-queue?limit=${limit}&offset=${offset}`
    );
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, 'Failed to load lead deduplication queue'));
    }
    const json: unknown = await response.json();
    return parseDedupeQueueResponse(json);
  }

  public async mergeCluster(payload: MergeClusterPayload): Promise<MergeClusterResultDto> {
    const response = await authFetch(`${LEAD_DEDUPE_API_BASE}/dedupe-queue/merge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        survivorId: payload.survivorId,
        duplicateIds: [...payload.duplicateIds],
      }),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, 'Failed to merge duplicate lead cluster'));
    }
    const json: unknown = await response.json();
    return parseMergeClusterResult(json);
  }

  public async resolveQuarantine(
    payload: ResolveQuarantinePayload
  ): Promise<ResolveQuarantineResultDto> {
    const body: Record<string, unknown> = {
      leadId: payload.leadId,
      action: payload.action,
    };
    if (payload.overridePhone && payload.overridePhone.trim()) {
      body.overridePhone = payload.overridePhone.trim();
    }
    const response = await authFetch(`${LEAD_DEDUPE_API_BASE}/quarantine/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, 'Failed to resolve quarantined lead'));
    }
    const json: unknown = await response.json();
    return parseResolveQuarantineResult(json);
  }
}

export const leadDedupeApiService = new LeadDedupeApiService();
