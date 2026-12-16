/**
 * @file src/features/server-status/ontology/ontologyNodes.service.ts
 * @description API client for paginated GET /api/ontology/nodes with AEG-043-P masking
 * @compliance AEG-042 (< 350 lines), AEG-043-P (Public Privacy Law)
 */

import {
  DEFAULT_PAGE_LIMIT,
  stripPrivateOntologyFields,
  type OntologyBranchFilter,
  type OntologyTreeNode,
} from './ontologySlidingWindow.fp';

export interface OntologyAncestor {
  readonly id: string;
  readonly label: string;
  readonly tier: 0 | 1 | 2 | 3 | 4;
}

export interface PaginatedOntologyNodesResult {
  readonly items: readonly OntologyTreeNode[];
  readonly nextCursor: string | null;
  readonly prevCursor: string | null;
  readonly totalChildren: number;
  readonly ancestors: readonly OntologyAncestor[];
}

export interface FetchOntologyNodesParams {
  readonly parentId: string | null;
  readonly branch?: OntologyBranchFilter;
  readonly cursor?: string | null;
  readonly limit?: number;
  readonly q?: string;
}

export async function fetchPaginatedOntologyNodes(
  params: FetchOntologyNodesParams
): Promise<PaginatedOntologyNodesResult> {
  const search = new URLSearchParams();
  if (params.parentId) search.set('parentId', params.parentId);
  if (params.branch) search.set('branch', params.branch);
  if (params.cursor) search.set('cursor', params.cursor);
  search.set('limit', String(params.limit ?? DEFAULT_PAGE_LIMIT));
  if (params.q && params.q.trim().length > 0) search.set('q', params.q.trim());

  const res = await fetch(`/api/ontology/nodes?${search.toString()}`, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Ontology nodes request failed (${res.status})`);
  }

  const raw = (await res.json()) as {
    items?: Array<Record<string, unknown>>;
    nextCursor?: string | null;
    prevCursor?: string | null;
    totalChildren?: number;
    ancestors?: OntologyAncestor[];
  };

  const items: OntologyTreeNode[] = (raw.items ?? []).map(item => {
    const clean = stripPrivateOntologyFields(item) as Record<string, unknown>;
    return {
      id: String(clean.id ?? ''),
      parentId: clean.parentId ? String(clean.parentId) : null,
      branch: clean.branch === 'AICC_SANCTUM' ? 'AICC_SANCTUM' : 'THE_HUB',
      tier: Number(clean.tier ?? 0) as 0 | 1 | 2 | 3 | 4,
      path: String(clean.materializedPath ?? clean.path ?? ''),
      objectLabel: String(clean.objectLabel ?? clean.id ?? ''),
      actorName: clean.actorName ? String(clean.actorName) : null,
      slotStatus: clean.slotStatus === 'VACANT' ? 'VACANT' : 'ACTIVE',
      childCount: Number(clean.childCount ?? 0),
    };
  });

  return {
    items,
    nextCursor: raw.nextCursor ?? null,
    prevCursor: raw.prevCursor ?? null,
    totalChildren: Number(raw.totalChildren ?? items.length),
    ancestors: raw.ancestors ?? [],
  };
}
