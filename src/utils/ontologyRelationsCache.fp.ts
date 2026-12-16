/**
 * @file src/utils/ontologyRelationsCache.fp.ts
 * @description 30s TTL cache for /api/aegis/ontology/relations/:nodeId and pure RUP focus highlighting.
 * @governance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP), AEG-003 (No new Contexts)
 */

import type { Edge, Node } from '@xyflow/react';
import type {
  OntologyEdge,
  OntologyNode,
  RupTriadResponse,
} from '../../shared/contracts/ontologyRelation.contract';

const RUP_CACHE_TTL_MS = 30_000;

interface CacheEntry {
  readonly expiresAt: number;
  readonly data: RupTriadResponse;
}

const triadCache = new Map<string, CacheEntry>();

export function clearRupTriadCache(): void {
  triadCache.clear();
}

export async function fetchRupTriadCached(
  nodeId: string,
  fetcher: typeof fetch = fetch
): Promise<RupTriadResponse | null> {
  const now = Date.now();
  const cached = triadCache.get(nodeId);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  try {
    const res = await fetcher(`/api/aegis/ontology/relations/${encodeURIComponent(nodeId)}`);
    if (!res.ok) return null;
    const payload = (await res.json()) as RupTriadResponse;
    triadCache.set(nodeId, { data: payload, expiresAt: now + RUP_CACHE_TTL_MS });
    return payload;
  } catch {
    return null;
  }
}

export function collectTriadNodeIds(triad: RupTriadResponse): Set<string> {
  const ids = new Set<string>([triad.focusNode.id]);
  for (const a of triad.actors) ids.add(a.id);
  for (const act of triad.actions) ids.add(act.id);
  for (const obj of triad.objects) ids.add(obj.id);
  return ids;
}

export function buildCrossDomainRupEdges(
  triad: RupTriadResponse,
  existingNodeIds: Set<string>,
  existingEdgeIds: Set<string>
): Edge[] {
  const extraEdges: Edge[] = [];
  const appendEdge = (edge: OntologyEdge) => {
    const edgeId = `rup-${edge.id}`;
    if (existingEdgeIds.has(edgeId)) return;
    if (!existingNodeIds.has(edge.source) || !existingNodeIds.has(edge.target)) return;
    existingEdgeIds.add(edgeId);
    extraEdges.push({
      id: edgeId,
      source: edge.source,
      target: edge.target,
      label: edge.verb,
      animated: true,
      style: { stroke: '#ef4444', strokeDasharray: '5 4', strokeWidth: 2 },
    });
  };

  for (const edge of triad.edges) {
    appendEdge(edge);
  }
  return extraEdges;
}

export function applyRupFocusHighlight<T extends Record<string, unknown>>(
  nodes: Node<T>[],
  edges: Edge[],
  triad: RupTriadResponse | null,
  isRelationsEnabled: boolean
): { nodes: Node<T>[]; edges: Edge[] } {
  if (!isRelationsEnabled || !triad) {
    return { nodes, edges };
  }

  const activeIds = collectTriadNodeIds(triad);
  const existingNodeIds = new Set(nodes.map(n => n.id));
  const existingEdgeIds = new Set(edges.map(e => e.id));

  const highlightedNodes = nodes.map(node => ({
    ...node,
    style: {
      ...(node.style ?? {}),
      opacity: activeIds.has(node.id) ? 1 : 0.35,
    },
  }));

  const rupEdges = buildCrossDomainRupEdges(triad, existingNodeIds, existingEdgeIds);
  return {
    nodes: highlightedNodes,
    edges: rupEdges.length > 0 ? [...edges, ...rupEdges] : edges,
  };
}

export function isSensitiveFieldLeak(text: string): boolean {
  return /(doorNumber|plotNumber|sdNumber|municipalityNo|dewaPremiseNo)/i.test(text);
}

export function formatSafeSubtitle(node: OntologyNode): string {
  if (!node.subtitle) return `${node.kind} · ${node.branchScope}`;
  return isSensitiveFieldLeak(node.subtitle) ? `${node.kind} · [MASKED]` : node.subtitle;
}
