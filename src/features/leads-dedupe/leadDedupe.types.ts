/**
 * leadDedupe.types.ts — Contracts for Lead Deduplication & Quarantine Review UI.
 * AEG-042 (< 350 lines) | AEG-051 (Fail-closed DTOs) | AEG-043-P (Masked phones)
 */

export type LeadDedupeTab = 'clusters' | 'quarantine';

export type QuarantineClassification =
  'RECOVERABLE_UAE' | 'RECOVERABLE_INTL' | 'LANDLINE' | 'SHORT_CODE' | 'INVALID';

export type QuarantineAction = 'RECOVER' | 'ARCHIVE';

export interface MaskedLeadQueueDto {
  readonly id: string;
  readonly name: string;
  readonly maskedPhone: string;
  readonly status: string;
  readonly source: string;
  readonly score: number;
  readonly roles: readonly string[];
  readonly tags: readonly string[];
  readonly isPastClient: boolean;
  readonly dealHistoryCount: number;
  readonly createdAtIso: string;
}

export interface DedupeCollisionClusterDto {
  readonly canonicalPhoneMasked: string;
  readonly suggestedSurvivorId: string;
  readonly duplicateIds: readonly string[];
  readonly members: readonly MaskedLeadQueueDto[];
}

export interface QuarantineQueueItemDto {
  readonly lead: MaskedLeadQueueDto;
  readonly classification: QuarantineClassification;
  readonly suggestedE164Masked: string | null;
  readonly salvageReason: string | null;
}

export interface DedupeQueueResponseDto {
  readonly duplicateCollisionTotal: number;
  readonly phoneQuarantinedTotal: number;
  readonly clusters: readonly DedupeCollisionClusterDto[];
  readonly quarantineItems: readonly QuarantineQueueItemDto[];
}

export interface MergeClusterPayload {
  readonly survivorId: string;
  readonly duplicateIds: readonly string[];
}

export interface MergeClusterResultDto {
  readonly survivorId: string;
  readonly mergedDuplicateIds: readonly string[];
  readonly canonicalPhoneMasked: string;
  readonly preservedRoles: readonly string[];
  readonly repointedRelations: number;
}

export interface ResolveQuarantinePayload {
  readonly leadId: string;
  readonly action: QuarantineAction;
  readonly overridePhone?: string;
}

export interface ResolveQuarantineResultDto {
  readonly leadId: string;
  readonly action: QuarantineAction;
  readonly classification: QuarantineClassification;
  readonly resolvedPhoneMasked: string | null;
}

export interface SurvivorPreview {
  readonly survivorId: string;
  readonly survivorName: string;
  readonly mergedRoles: readonly string[];
  readonly totalDealHistory: number;
  readonly highestScore: number;
  readonly candidateCount: number;
  readonly isPastClient: boolean;
}

export interface QuarantineReasonMeta {
  readonly label: string;
  readonly badgeClass: string;
  readonly recoverable: boolean;
}
