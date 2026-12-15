/**
 * @file src/features/architecture-tree/architectureTreeLayout.fp.ts
 * @description Pure Dagre layout builder for the White Caves Shared DAG Tree in React Flow
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP)
 */
import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import {
  buildWhiteCavesSharedGraph,
  type WhiteCavesGraphNode,
} from '../../../shared/domain/whiteCavesSharedDagTree';

export type TowerFilter = 'ALL' | 'THE_HUB' | 'AICC_SANCTUM';

const NODE_WIDTH = 260;
const NODE_HEIGHT = 64;

const isNodeVisible = (
  node: WhiteCavesGraphNode,
  towerFilter: TowerFilter,
  departmentsExpanded: boolean
): boolean => {
  if (!departmentsExpanded && (node.t === 'SHARED_DEPT' || node.l >= 5)) {
    return false;
  }
  if (towerFilter === 'THE_HUB') {
    if (node.i === 'AICC_SANCTUM' || node.i === 'LEAF_AI_STAFF') return false;
  } else if (towerFilter === 'AICC_SANCTUM') {
    if (node.i === 'THE_HUB' || node.i === 'FLOOR_13_MD_OFFICE' || node.i === 'LEAF_HUMAN_STAFF') {
      return false;
    }
  }
  return true;
};

export function buildReactFlowElements(
  towerFilter: TowerFilter,
  departmentsExpanded: boolean
): { nodes: Node[]; edges: Edge[] } {
  const allNodes = buildWhiteCavesSharedGraph();
  const visibleNodes = allNodes.filter(n => isNodeVisible(n, towerFilter, departmentsExpanded));
  const visibleIds = new Set(visibleNodes.map(n => n.i));

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', nodesep: 36, ranksep: 72 });

  for (const node of visibleNodes) {
    g.setNode(node.i, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  const edges: Edge[] = [];
  for (const node of visibleNodes) {
    for (const childId of node.c) {
      if (!visibleIds.has(childId)) continue;
      g.setEdge(node.i, childId);
      const isSharedEdge = node.s;
      edges.push({
        id: `${node.i}->${childId}`,
        source: node.i,
        target: childId,
        animated: isSharedEdge,
        style: isSharedEdge
          ? { stroke: '#E31E24', strokeDasharray: '5 4', strokeWidth: 1.8 }
          : { stroke: '#64748B', strokeWidth: 1.5 },
      });
    }
  }

  dagre.layout(g);

  const nodes: Node[] = visibleNodes.map(node => {
    const pos = g.node(node.i);
    return {
      id: node.i,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
      data: { label: node.n },
      style: {
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        fontSize: '11px',
        fontWeight: 600,
        borderRadius: '8px',
        padding: '8px 10px',
        background: node.t === 'ROOT' ? '#0F172A' : '#FFFFFF',
        color: node.t === 'ROOT' ? '#FFFFFF' : '#0F172A',
        border: node.s ? '2px dashed #E31E24' : '1px solid #CBD5E1',
      },
    };
  });

  return { nodes, edges };
}
