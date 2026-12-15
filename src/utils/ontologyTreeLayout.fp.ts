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

const NODE_WIDTH = 260;
const NODE_HEIGHT = 64;

export function buildOntologyFlowElements(
  branchFilter: OntologyBranchFilter,
  maxLevel: number,
  sourceNodes: readonly Pick<
    DomainTreeNode,
    'id' | 'name' | 'level' | 'stereotype' | 'parentIds' | 'childIds'
  >[] = WHITE_CAVES_MASTER_TREE
): { nodes: Node[]; edges: Edge[] } {
  const visibleNodes = sourceNodes.filter(node => {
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
      const target = visibleNodes.find(n => n.id === childId);
      const isShared = target ? target.parentIds.length > 1 : false;
      edges.push({
        id: `${node.id}->${childId}`,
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

  const nodes: Node[] = visibleNodes.map(node => {
    const pos = g.node(node.id);
    const isShared = node.parentIds.length > 1;
    return {
      id: node.id,
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
      data: { label: `${node.name} (L${node.level})` },
      style: {
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        fontSize: '11px',
        fontWeight: 600,
        borderRadius: '8px',
        padding: '8px 10px',
        background: node.stereotype === 'ROOT' ? '#0F172A' : '#FFFFFF',
        color: node.stereotype === 'ROOT' ? '#FFFFFF' : '#0F172A',
        border: isShared ? '2px dashed #EF4444' : '1px solid #CBD5E1',
      },
    };
  });

  return { nodes, edges };
}
