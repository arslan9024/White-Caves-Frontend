/**
 * @file src/utils/architectureTreeLayout.fp.ts
 * @description Pure Dagre layout & FIFO/MD badge builder for /dashboard/architecture-tree
 * @compliance AEG-042 (< 350 lines), AEG-046 (Pure FP), AEG-056 (Zero inline styles)
 */
import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import {
  buildWhiteCavesSharedGraph,
  type WhiteCavesGraphNode,
} from '../../shared/domain/whiteCavesSharedDagTree';
import {
  getMdEscalationItems,
  seedStandardWorkflowQueues,
  type FIFOQueueState,
} from '../../shared/domain/whiteCavesActionQueues.fp';
import {
  DAG_LAYOUT_CONFIG,
  type ArchitectureBranchFilter,
} from '../pages/dashboard/architecture-tree/architectureTree.constants';

export interface ArchitectureDagResult {
  readonly nodes: Node[];
  readonly edges: Edge[];
  readonly totalPendingActions: number;
  readonly mdEscalationCount: number;
}

function getNodeClassName(node: WhiteCavesGraphNode): string {
  if (node.t === 'ROOT') return 'arch-dag-node arch-dag-node--root';
  if (node.s) return 'arch-dag-node arch-dag-node--shared';
  if (node.i === 'THE_HUB' || node.i === 'FLOOR_13_MD_OFFICE' || node.i === 'LEAF_HUMAN_STAFF') {
    return 'arch-dag-node arch-dag-node--hub';
  }
  if (node.i === 'AICC_SANCTUM' || node.i === 'LEAF_AI_STAFF') {
    return 'arch-dag-node arch-dag-node--sanctum';
  }
  return 'arch-dag-node arch-dag-node--default';
}

function matchesBranchFilter(
  node: WhiteCavesGraphNode,
  branchFilter: ArchitectureBranchFilter
): boolean {
  if (branchFilter === 'SHARED_ONLY') return node.s || node.t === 'ROOT';
  if (branchFilter === 'THE_HUB') {
    return node.i !== 'AICC_SANCTUM' && node.i !== 'LEAF_AI_STAFF';
  }
  if (branchFilter === 'AICC_SANCTUM') {
    return node.i !== 'THE_HUB' && node.i !== 'FLOOR_13_MD_OFFICE' && node.i !== 'LEAF_HUMAN_STAFF';
  }
  return true;
}

export function buildArchitectureDagElements(
  branchFilter: ArchitectureBranchFilter,
  maxLevel: number,
  queues: readonly FIFOQueueState[] = Object.values(seedStandardWorkflowQueues())
): ArchitectureDagResult {
  const allNodes = buildWhiteCavesSharedGraph();
  const visibleNodes = allNodes.filter(
    node => node.l <= maxLevel && matchesBranchFilter(node, branchFilter)
  );
  const visibleIds = new Set(visibleNodes.map(n => n.i));

  const mdEscalations = getMdEscalationItems(queues);
  const totalPendingActions = queues.reduce((sum, q) => sum + q.items.length, 0);

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: DAG_LAYOUT_CONFIG.rankdir,
    nodesep: DAG_LAYOUT_CONFIG.nodesep,
    ranksep: DAG_LAYOUT_CONFIG.ranksep,
  });

  for (const node of visibleNodes) {
    g.setNode(node.i, {
      width: DAG_LAYOUT_CONFIG.nodeWidth,
      height: DAG_LAYOUT_CONFIG.nodeHeight,
    });
  }

  const edges: Edge[] = [];
  for (const node of visibleNodes) {
    for (const childId of node.c) {
      if (!visibleIds.has(childId)) continue;
      g.setEdge(node.i, childId);
      const target = visibleNodes.find(n => n.i === childId);
      const isSharedEdge = target ? target.s : false;
      edges.push({
        id: `${node.i}->${childId}`,
        source: node.i,
        target: childId,
        animated: isSharedEdge,
        className: isSharedEdge ? 'stroke-red-500' : 'stroke-slate-400',
      });
    }
  }

  dagre.layout(g);

  const nodes: Node[] = visibleNodes.map(node => {
    const pos = g.node(node.i);
    const queueCount = queues
      .flatMap(q => q.items)
      .filter(item => item.targetTreeNodeId === node.i).length;
    const mdCount = mdEscalations.filter(item => item.targetTreeNodeId === node.i).length;
    const badge =
      queueCount > 0 ? ` • FIFO:${queueCount}${mdCount > 0 ? ` (MD:${mdCount})` : ''}` : '';
    const sharedTag = node.s ? ' ◆' : '';

    return {
      id: node.i,
      position: {
        x: pos.x - DAG_LAYOUT_CONFIG.nodeWidth / 2,
        y: pos.y - DAG_LAYOUT_CONFIG.nodeHeight / 2,
      },
      data: {
        label: `[L${node.l}] ${node.n}${sharedTag}${badge}`,
      },
      className: getNodeClassName(node),
    };
  });

  return {
    nodes,
    edges,
    totalPendingActions,
    mdEscalationCount: mdEscalations.length,
  };
}
