/**
 * @file src/utils/ontologyTreeLayout.fp.ts
 * @description Pure Dagre layout builder for /server-status/ontology/objects
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP)
 */
import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import { WHITE_CAVES_MASTER_TREE } from '../../shared/domain/whiteCavesMasterTree.constants';
import type { DomainTreeNode } from '../../shared/domain/whiteCavesMasterTree.types';

export type OntologyBranchFilter = 'ALL' | 'THE_HUB' | 'AICC_SANCTUM';
export type OntologyLayoutDirection = 'TB' | 'LR';

const NODE_WIDTH = 260;
const NODE_HEIGHT = 72;

export function buildOntologyFlowElements(
  branchFilter: OntologyBranchFilter,
  maxLevel: number,
  sourceNodes: readonly Pick<
    DomainTreeNode,
    'id' | 'name' | 'level' | 'stereotype' | 'parentIds' | 'childIds'
  >[] = WHITE_CAVES_MASTER_TREE,
  searchQuery = '',
  direction: OntologyLayoutDirection = 'TB'
): { nodes: Node[]; edges: Edge[] } {
  const dedupedById = new Map<
    string,
    Pick<DomainTreeNode, 'id' | 'name' | 'level' | 'stereotype' | 'parentIds' | 'childIds'>
  >();
  for (const node of sourceNodes) {
    if (!dedupedById.has(node.id)) {
      dedupedById.set(node.id, node);
    }
  }

  const visibleNodes = Array.from(dedupedById.values()).filter(node => {
    if (node.level > maxLevel) return false;
    if (branchFilter === 'THE_HUB') {
      return node.id !== 'AICC_SANCTUM' && node.id !== 'SOVEREIGN_COUNCIL';
    }
    if (branchFilter === 'AICC_SANCTUM') {
      return node.id !== 'THE_HUB' && node.id !== 'FLOOR_13_EXEC';
    }
    return true;
  });

  const visibleIds = new Set(visibleNodes.map(n => n.id));
  const nodeById = new Map(visibleNodes.map(n => [n.id, n]));
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 48, ranksep: 80 });

  for (const node of visibleNodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  const edges: Edge[] = [];
  const seenEdges = new Set<string>();
  for (const node of visibleNodes) {
    for (const childId of node.childIds) {
      if (!visibleIds.has(childId) || node.id === childId) continue;
      const edgeId = `${node.id}->${childId}`;
      if (seenEdges.has(edgeId)) continue;
      seenEdges.add(edgeId);

      g.setEdge(node.id, childId);
      const target = nodeById.get(childId);
      const isShared = target ? target.parentIds.length > 1 : false;
      edges.push({
        id: edgeId,
        source: node.id,
        target: childId,
        animated: isShared,
        style: isShared
          ? { stroke: '#EF4444', strokeDasharray: '5 4', strokeWidth: 1.8 }
          : { stroke: '#64748B', strokeWidth: 1.5 },
      });
    }
  }

  dagre.layout(g);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const nodes: Node[] = visibleNodes.map((node, index) => {
    const pos = g.node(node.id);
    const rawX = pos && Number.isFinite(pos.x) ? pos.x - NODE_WIDTH / 2 : index * 40;
    const rawY = pos && Number.isFinite(pos.y) ? pos.y - NODE_HEIGHT / 2 : index * 40;
    const isShared = node.parentIds.length > 1;
    const matchesQuery =
      !normalizedQuery ||
      node.name.toLowerCase().includes(normalizedQuery) ||
      node.id.toLowerCase().includes(normalizedQuery) ||
      node.stereotype.toLowerCase().includes(normalizedQuery);

    return {
      id: node.id,
      type: 'ontologyNode',
      position: { x: rawX, y: rawY },
      data: {
        label: `${node.name} (L${node.level})`,
        name: node.name,
        level: node.level,
        stereotype: node.stereotype,
        parentCount: node.parentIds.length,
        childCount: node.childIds.length,
        isShared,
        isDimmed: !matchesQuery,
      },
    };
  });

  return { nodes, edges };
}
