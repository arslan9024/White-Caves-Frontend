/**
 * @file src/features/server-status/ontology/ontologyNodes.service.ts
 * @description API client for paginated GET /api/ontology/nodes with AEG-043-P masking
 * @compliance AEG-042 (< 350 lines), AEG-043-P (Public Privacy Law)
 */

import { executeApiFetch } from '../../../hooks/api/apiFetchCore.fp';
import { ONTOLOGY_NODES_ENDPOINT } from './ontologyEndpoints.constants';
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

// @public-api
export async function fetchPaginatedOntologyNodes(
  params: FetchOntologyNodesParams
): Promise<PaginatedOntologyNodesResult> {
  const raw = await executeApiFetch<{
    items?: Array<Record<string, unknown>>;
    nextCursor?: string | null;
    prevCursor?: string | null;
    totalChildren?: number;
    ancestors?: OntologyAncestor[];
  }>({
    url: ONTOLOGY_NODES_ENDPOINT,
    method: 'GET',
    params: {
      parentId: params.parentId,
      branch: params.branch,
      cursor: params.cursor,
      limit: params.limit ?? DEFAULT_PAGE_LIMIT,
      q: params.q && params.q.trim().length > 0 ? params.q.trim() : undefined,
    },
  });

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
