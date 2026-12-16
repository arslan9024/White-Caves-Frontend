/**
 * @file src/features/server-status/ontology/ontologySlidingWindow.fp.ts
 * @description Pure functional sliding depth-window slicing, page-boundary math, breadcrumbs, and AEG-043-P masking
 * @compliance AEG-042 (< 350 lines), AEG-043-P (Public Privacy Law), AEG-046 (Hybrid OOP/FP)
 */

export type OntologyBranchFilter = 'ALL' | 'THE_HUB' | 'AICC_SANCTUM';
export type DepthWindowSize = 1 | 2 | 3;

export interface OntologyTreeNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly branch?: 'THE_HUB' | 'AICC_SANCTUM';
  readonly tier: 0 | 1 | 2 | 3 | 4;
  readonly path: string;
  readonly objectLabel: string;
  readonly actorName: string | null;
  readonly slotStatus: 'ACTIVE' | 'VACANT';
  readonly childCount: number;
}

export interface PageBounds {
  readonly page: number;
  readonly totalPages: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly totalItems: number;
}

export const DEFAULT_PAGE_LIMIT = 36;
export const MAX_CANVAS_NODES = 60;

export const AEG_043_P_FORBIDDEN_KEYS = new Set<string>([
  'doorNumber',
  'plotNumber',
  'sdNumber',
  'municipalityNo',
  'dewaPremiseNo',
  'ownerMobile',
  'ownerPhone',
  'ownerEmail',
]);

export const extractAncestorIds = (materializedPath: string): readonly string[] =>
  materializedPath.split('/').filter(Boolean).slice(0, -1);

export const mergeChildrenIntoFlatMap = (
  existing: ReadonlyMap<string, OntologyTreeNode>,
  incoming: readonly OntologyTreeNode[]
): Map<string, OntologyTreeNode> => {
  const next = new Map(existing);
  for (const node of incoming) next.set(node.id, node);
  return next;
};

export function computePageBounds(
  offset: number,
  totalItems: number,
  limit: number = DEFAULT_PAGE_LIMIT
): PageBounds {
  const safeLimit = Math.max(1, limit);
  const safeTotal = Math.max(0, totalItems);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const clampedOffset = Math.min(Math.max(0, offset), Math.max(0, (totalPages - 1) * safeLimit));
  const page = Math.floor(clampedOffset / safeLimit) + 1;
  const startIndex = safeTotal === 0 ? 0 : clampedOffset + 1;
  const endIndex = Math.min(safeTotal, clampedOffset + safeLimit);
  return { page, totalPages, startIndex, endIndex, totalItems: safeTotal };
}

export function sliceSlidingDepthWindow(
  nodeMap: ReadonlyMap<string, OntologyTreeNode>,
  focusedNodeId: string,
  depthWindow: DepthWindowSize,
  branchFilter: OntologyBranchFilter = 'ALL',
  maxNodes: number = MAX_CANVAS_NODES
): readonly OntologyTreeNode[] {
  const root = nodeMap.get(focusedNodeId);
  if (!root) return [];

  const result: OntologyTreeNode[] = [root];
  const visited = new Set<string>([root.id]);
  let frontier: OntologyTreeNode[] = [root];

  for (let depth = 1; depth <= depthWindow; depth += 1) {
    const nextFrontier: OntologyTreeNode[] = [];
    for (const parent of frontier) {
      for (const candidate of nodeMap.values()) {
        if (candidate.parentId !== parent.id || visited.has(candidate.id)) continue;
        if (branchFilter !== 'ALL' && candidate.branch && candidate.branch !== branchFilter)
          continue;
        visited.add(candidate.id);
        result.push(candidate);
        nextFrontier.push(candidate);
        if (result.length >= maxNodes) {
          return result;
        }
      }
    }
    frontier = nextFrontier;
    if (frontier.length === 0) break;
  }

  return result;
}

export function stripPrivateOntologyFields<T extends Record<string, unknown>>(
  payload: T
): Partial<T> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (!AEG_043_P_FORBIDDEN_KEYS.has(key)) {
      sanitized[key] = value;
    }
  }
  return sanitized as Partial<T>;
}
