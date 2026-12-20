/**
 * @file src/features/server-status/ontology/actorMobilityAudit.fp.ts
 * @description Pure functional formatter and fetcher for AEG-043-P masked actor mobility audit history.
 * @governance AEG-042 (< 350 lines), AEG-043-P (Privacy Masking), AEG-046 (Pure FP), AEG-047 (Strict TypeScript)
 */

import { executeApiFetch } from '../../../hooks/api/apiFetchCore.fp';
import { ontologyActorMobilityHistoryEndpoint } from './ontologyEndpoints.constants';

export type MobilityAuditAction = 'PROMOTE_ACTOR' | 'DEMOTE_ACTOR' | 'TRANSFER_ACTOR';

export interface MaskedMobilityAuditItem {
  readonly auditId: string;
  readonly employeeId: string;
  readonly action: MobilityAuditAction;
  readonly sourceTier: string;
  readonly targetTier: string;
  readonly sourceObjectId: string;
  readonly targetObjectId: string;
  readonly performedBy: string;
  readonly timestamp: string;
}

export interface FormattedMobilityAuditRow {
  readonly id: string;
  readonly actionLabel: string;
  readonly transitionSummary: string;
  readonly stationSummary: string;
  readonly performedByLabel: string;
  readonly formattedTime: string;
}

const ACTION_LABELS: Record<MobilityAuditAction, string> = {
  PROMOTE_ACTOR: 'Promote',
  DEMOTE_ACTOR: 'Demote',
  TRANSFER_ACTOR: 'Transfer',
};

export function maskActorIdentifier(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'SYSTEM_SOVEREIGN';
  if (trimmed.includes('MASKED(AEG-043-P)')) return trimmed;
  if (trimmed.length <= 4) return trimmed;
  return `${trimmed.slice(0, 3)}•••${trimmed.slice(-2)}`;
}

export function formatMobilityAuditEntry(item: MaskedMobilityAuditItem): FormattedMobilityAuditRow {
  const actionLabel = ACTION_LABELS[item.action] ?? item.action;
  const transitionSummary = `${item.sourceTier} -> ${item.targetTier}`;
  const stationSummary = `${item.sourceObjectId} -> ${item.targetObjectId}`;
  const performedByLabel = maskActorIdentifier(item.performedBy);
  const date = new Date(item.timestamp);
  const formattedTime = Number.isNaN(date.getTime())
    ? item.timestamp
    : date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  return {
    id: item.auditId,
    actionLabel,
    transitionSummary,
    stationSummary,
    performedByLabel,
    formattedTime,
  };
}

export async function fetchActorMobilityHistory(
  actorId: string
): Promise<readonly MaskedMobilityAuditItem[]> {
  try {
    const data = await executeApiFetch<{ history?: MaskedMobilityAuditItem[] }>({
      url: ontologyActorMobilityHistoryEndpoint(actorId),
      method: 'GET',
    });
    return Array.isArray(data.history) ? data.history : [];
  } catch (err) {
    console.warn('[actorMobilityAudit] Failed to fetch mobility history:', err);
    return [];
  }
}
