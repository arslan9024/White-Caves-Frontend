/**
 * leadDedupe.fp.ts — Pure FP survivor role/tag diffing, masked display formatting,
 * cluster sorting, and fail-closed DTO validation.
 * AEG-042 (< 350 lines) | AEG-046 (Pure FP, zero I/O) | AEG-043-P | AEG-051
 */

import type {
  DedupeCollisionClusterDto,
  DedupeQueueResponseDto,
  MaskedLeadQueueDto,
  MergeClusterResultDto,
  QuarantineAction,
  QuarantineClassification,
  QuarantineQueueItemDto,
  QuarantineReasonMeta,
  ResolveQuarantineResultDto,
  SurvivorPreview,
} from './leadDedupe.types';

const CANONICAL_ROLE_ORDER = ['LANDLORD', 'TENANT', 'BUYER', 'SELLER', 'OTHER'] as const;

const VALID_CLASSIFICATIONS: ReadonlySet<string> = new Set<QuarantineClassification>([
  'RECOVERABLE_UAE',
  'RECOVERABLE_INTL',
  'LANDLINE',
  'SHORT_CODE',
  'INVALID',
]);

const QUARANTINE_META_MAP: Readonly<Record<QuarantineClassification, QuarantineReasonMeta>> = {
  RECOVERABLE_UAE: {
    label: 'Recoverable UAE',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    recoverable: true,
  },
  RECOVERABLE_INTL: {
    label: 'Recoverable Intl',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    recoverable: true,
  },
  LANDLINE: {
    label: 'Landline',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    recoverable: false,
  },
  SHORT_CODE: {
    label: 'Short Code',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    recoverable: false,
  },
  INVALID: {
    label: 'Invalid Length',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    recoverable: false,
  },
};

export function maskPhoneDisplay(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '***----';
  const trimmed = raw.trim();
  if (!trimmed) return '***----';
  if (trimmed.startsWith('***') && trimmed.length <= 7) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 4) return '***----';
  return `***${digits.slice(-4)}`;
}

export function getQuarantineReasonMeta(
  classification: QuarantineClassification
): QuarantineReasonMeta {
  return QUARANTINE_META_MAP[classification] ?? QUARANTINE_META_MAP.INVALID;
}

export function computeSurvivorPreview(cluster: DedupeCollisionClusterDto): SurvivorPreview {
  const survivor =
    cluster.members.find(m => m.id === cluster.suggestedSurvivorId) ?? cluster.members[0];

  const roleSet = new Set<string>();
  let totalDealHistory = 0;
  let highestScore = 0;
  let isPastClient = false;

  for (const member of cluster.members) {
    totalDealHistory += member.dealHistoryCount;
    if (member.score > highestScore) highestScore = member.score;
    if (member.isPastClient) isPastClient = true;
    for (const role of member.roles) {
      const normalized = role.trim().toUpperCase();
      if (normalized) roleSet.add(normalized);
    }
  }

  const orderedRoles: string[] = [];
  for (const canonical of CANONICAL_ROLE_ORDER) {
    if (roleSet.has(canonical)) {
      orderedRoles.push(canonical);
      roleSet.delete(canonical);
    }
  }
  for (const extra of Array.from(roleSet).sort()) {
    orderedRoles.push(extra);
  }

  return {
    survivorId: survivor?.id ?? cluster.suggestedSurvivorId,
    survivorName: survivor?.name ?? 'Unknown Lead',
    mergedRoles: orderedRoles,
    totalDealHistory,
    highestScore,
    candidateCount: cluster.members.length,
    isPastClient,
  };
}

export function sortCollisionClusters(
  clusters: readonly DedupeCollisionClusterDto[]
): DedupeCollisionClusterDto[] {
  return [...clusters].sort((a, b) => {
    const dealsA = a.members.reduce((sum, m) => sum + m.dealHistoryCount, 0);
    const dealsB = b.members.reduce((sum, m) => sum + m.dealHistoryCount, 0);
    if (dealsB !== dealsA) return dealsB - dealsA;
    if (b.members.length !== a.members.length) return b.members.length - a.members.length;
    return a.canonicalPhoneMasked.localeCompare(b.canonicalPhoneMasked);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(obj: Record<string, unknown>, key: string, fallback = ''): string {
  const val = obj[key];
  return typeof val === 'string' ? val : fallback;
}

function readNumber(obj: Record<string, unknown>, key: string, fallback = 0): number {
  const val = obj[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function readStringArray(obj: Record<string, unknown>, key: string): string[] {
  const val = obj[key];
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

function parseMaskedLeadDto(raw: unknown): MaskedLeadQueueDto | null {
  if (!isRecord(raw)) return null;
  const id = readString(raw, 'id');
  if (!id) return null;
  return {
    id,
    name: readString(raw, 'name', 'Unnamed Lead'),
    maskedPhone: maskPhoneDisplay(readString(raw, 'maskedPhone')),
    status: readString(raw, 'status', 'NEW'),
    source: readString(raw, 'source', 'UNKNOWN'),
    score: readNumber(raw, 'score', 0),
    roles: readStringArray(raw, 'roles'),
    tags: readStringArray(raw, 'tags'),
    isPastClient: raw.isPastClient === true,
    dealHistoryCount: readNumber(raw, 'dealHistoryCount', 0),
    createdAtIso: readString(raw, 'createdAtIso'),
  };
}

export function parseDedupeQueueResponse(raw: unknown): DedupeQueueResponseDto {
  if (!isRecord(raw) || raw.success !== true || !isRecord(raw.data)) {
    throw new Error('Invalid dedupe queue response envelope');
  }
  const data = raw.data;
  const rawClusters = Array.isArray(data.clusters) ? data.clusters : [];
  const clusters: DedupeCollisionClusterDto[] = [];

  for (const item of rawClusters) {
    if (!isRecord(item)) continue;
    const membersRaw = Array.isArray(item.members) ? item.members : [];
    const members = membersRaw
      .map(parseMaskedLeadDto)
      .filter((m): m is MaskedLeadQueueDto => m !== null);
    const suggestedSurvivorId = readString(item, 'suggestedSurvivorId');
    if (!suggestedSurvivorId || members.length === 0) continue;
    clusters.push({
      canonicalPhoneMasked: maskPhoneDisplay(readString(item, 'canonicalPhoneMasked')),
      suggestedSurvivorId,
      duplicateIds: readStringArray(item, 'duplicateIds'),
      members,
    });
  }

  const rawQuarantine = Array.isArray(data.quarantineItems) ? data.quarantineItems : [];
  const quarantineItems: QuarantineQueueItemDto[] = [];

  for (const item of rawQuarantine) {
    if (!isRecord(item)) continue;
    const lead = parseMaskedLeadDto(item.lead);
    if (!lead) continue;
    const clsRaw = readString(item, 'classification', 'INVALID');
    const classification: QuarantineClassification = VALID_CLASSIFICATIONS.has(clsRaw)
      ? (clsRaw as QuarantineClassification)
      : 'INVALID';
    const suggestedRaw = item.suggestedE164Masked;
    const reasonRaw = item.salvageReason;
    quarantineItems.push({
      lead,
      classification,
      suggestedE164Masked: typeof suggestedRaw === 'string' ? maskPhoneDisplay(suggestedRaw) : null,
      salvageReason: typeof reasonRaw === 'string' ? reasonRaw : null,
    });
  }

  return {
    duplicateCollisionTotal: readNumber(data, 'duplicateCollisionTotal', 0),
    phoneQuarantinedTotal: readNumber(data, 'phoneQuarantinedTotal', 0),
    clusters: sortCollisionClusters(clusters),
    quarantineItems,
  };
}

export function parseMergeClusterResult(raw: unknown): MergeClusterResultDto {
  if (!isRecord(raw) || raw.success !== true || !isRecord(raw.data)) {
    throw new Error('Invalid merge cluster response envelope');
  }
  const data = raw.data;
  const survivorId = readString(data, 'survivorId');
  if (!survivorId) throw new Error('Missing survivorId in merge response');
  return {
    survivorId,
    mergedDuplicateIds: readStringArray(data, 'mergedDuplicateIds'),
    canonicalPhoneMasked: maskPhoneDisplay(readString(data, 'canonicalPhoneMasked')),
    preservedRoles: readStringArray(data, 'preservedRoles'),
    repointedRelations: readNumber(data, 'repointedRelations', 0),
  };
}

export function parseResolveQuarantineResult(raw: unknown): ResolveQuarantineResultDto {
  if (!isRecord(raw) || raw.success !== true || !isRecord(raw.data)) {
    throw new Error('Invalid quarantine resolution response envelope');
  }
  const data = raw.data;
  const leadId = readString(data, 'leadId');
  const actionRaw = readString(data, 'action');
  const action: QuarantineAction = actionRaw === 'RECOVER' ? 'RECOVER' : 'ARCHIVE';
  const clsRaw = readString(data, 'classification', 'INVALID');
  const classification: QuarantineClassification = VALID_CLASSIFICATIONS.has(clsRaw)
    ? (clsRaw as QuarantineClassification)
    : 'INVALID';
  if (!leadId) throw new Error('Missing leadId in quarantine resolution response');
  return {
    leadId,
    action,
    classification,
    resolvedPhoneMasked:
      typeof data.resolvedPhoneMasked === 'string'
        ? maskPhoneDisplay(data.resolvedPhoneMasked)
        : null,
  };
}
