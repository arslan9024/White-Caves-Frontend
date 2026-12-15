/**
 * @file src/features/architecture-tree/architectureTreeLayout.fp.ts
 * @description Pure Dagre layout builder for the White Caves Master Domain Tree in React Flow
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP)
 */
import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import { WHITE_CAVES_MASTER_TREE } from '../../../shared/domain/whiteCavesMasterTree.constants';
import type { DomainTreeNode } from '../../../shared/domain/whiteCavesMasterTree.types';

export type TowerFilter = 'ALL' | 'THE_HUB' | 'AICC_SANCTUM';

const NODE_WIDTH = 260;
const NODE_HEIGHT = 64;

const isSharedNode = (node: DomainTreeNode): boolean => node.parentIds.length > 1;

const isNodeVisible = (
  node: DomainTreeNode,
  towerFilter: TowerFilter,
  departmentsExpanded: boolean
): boolean => {
  if (
    !departmentsExpanded &&
    node.stereotype === 'DOMAIN_ENTITY' &&
    node.parentIds.includes('DEPARTMENTS')
  ) {
    return false;
  }
  if (towerFilter === 'THE_HUB') {
    if (node.id === 'AICC_SANCTUM' || node.id === 'SOVEREIGN_COUNCIL') return false;
  } else if (towerFilter === 'AICC_SANCTUM') {
    if (node.id === 'THE_HUB' || node.id === 'FLOOR_13_EXEC') return false;
  }
  return true;
};

export function buildReactFlowElements(
  towerFilter: TowerFilter,
  departmentsExpanded: boolean
): { nodes: Node[]; edges: Edge[] } {
  const visibleNodes = WHITE_CAVES_MASTER_TREE.filter(n =>
    isNodeVisible(n, towerFilter, departmentsExpanded)
  );
  const visibleIds = new Set(visibleNodes.map(n => n.id));

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', nodesep: 36, ranksep: 72 });

  for (const node of visibleNodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  const edges: Edge[] = [];
  for (const node of visibleNodes) {
    for (const childId of node.childIds) {
      if (!visibleIds.has(childId)) continue;
      g.setEdge(node.id, childId);
      const targetNode = visibleNodes.find(n => n.id === childId);
      const isSharedEdge = targetNode ? isSharedNode(targetNode) : false;
      edges.push({
        id: `${node.id}->${childId}`,
        source: node.id,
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
    const pos = g.node(node.id);
    const shared = isSharedNode(node);
    return {
      id: node.id,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
      data: { label: node.name },
      style: {
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        fontSize: '11px',
        fontWeight: 600,
        borderRadius: '8px',
        padding: '8px 10px',
        background: node.stereotype === 'ROOT' ? '#0F172A' : '#FFFFFF',
        color: node.stereotype === 'ROOT' ? '#FFFFFF' : '#0F172A',
        border: shared ? '2px dashed #E31E24' : '1px solid #CBD5E1',
      },
    };
  });

  return { nodes, edges };
}
