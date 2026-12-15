/**
 * @file src/features/server-status/ontology/ontologyGraphLayout.fp.ts
 * @description Pure functional Dagre DAG layout & filtering engine for Ontology Objects
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP)
 */
import dagre from '@dagrejs/dagre';
import { Position, type Edge, type Node } from '@xyflow/react';
import { WHITE_CAVES_MASTER_TREE } from '../../../../shared/domain/whiteCavesMasterTree.constants';
import type { DomainTreeNode } from '../../../../shared/domain/whiteCavesMasterTree.types';

export type OntologyBranchFilter = 'ALL' | 'THE_HUB' | 'AICC_SANCTUM';
export type OntologyLayoutDirection = 'TB' | 'LR';

export interface OntologyRelationship {
  source: string;
  target: string;
  animated?: boolean;
}

export interface OntologyDagNodeSeed {
  id: string;
  name: string;
  level: number;
  stereotype: string;
  isShared?: boolean;
  isDimmed?: boolean;
}

export const ONTOLOGY_NODE_WIDTH = 260;
export const ONTOLOGY_NODE_HEIGHT = 76;

export function buildGenericOntologyDagLayout<T extends OntologyDagNodeSeed>(
  seeds: readonly T[],
  relationships: readonly OntologyRelationship[],
  direction: OntologyLayoutDirection = 'TB'
): { nodes: Node[]; edges: Edge[] } {
  const dedupedById = new Map<string, T>();
  for (const seed of seeds) {
    if (seed.id && !dedupedById.has(seed.id)) {
      dedupedById.set(seed.id, seed);
    }
  }

  const visibleNodes = Array.from(dedupedById.values());
  const visibleIds = new Set(visibleNodes.map(n => n.id));
  const parentCounts = new Map<string, number>();
  const childCounts = new Map<string, number>();

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 48, ranksep: 80 });

  for (const node of visibleNodes) {
    g.setNode(node.id, { width: ONTOLOGY_NODE_WIDTH, height: ONTOLOGY_NODE_HEIGHT });
    parentCounts.set(node.id, 0);
    childCounts.set(node.id, 0);
  }

  const edges: Edge[] = [];
  const seenEdges = new Set<string>();

  for (const rel of relationships) {
    if (!visibleIds.has(rel.source) || !visibleIds.has(rel.target) || rel.source === rel.target) {
      continue;
    }
    const edgeId = `${rel.source}->${rel.target}`;
    if (seenEdges.has(edgeId)) continue;
    seenEdges.add(edgeId);

    g.setEdge(rel.source, rel.target);
    childCounts.set(rel.source, (childCounts.get(rel.source) ?? 0) + 1);
    parentCounts.set(rel.target, (parentCounts.get(rel.target) ?? 0) + 1);

    const isShared = Boolean(rel.animated);
    edges.push({
      id: edgeId,
      source: rel.source,
      target: rel.target,
      animated: isShared,
      style: isShared
        ? { stroke: '#EF4444', strokeDasharray: '5 4', strokeWidth: 1.8 }
        : { stroke: '#64748B', strokeWidth: 1.5 },
    });
  }

  if (visibleNodes.length > 0) {
    dagre.layout(g);
  }

  const isHorizontal = direction === 'LR';
  const nodes: Node[] = visibleNodes.map((node, index) => {
    const pos = g.node(node.id);
    const x = pos && Number.isFinite(pos.x) ? pos.x - ONTOLOGY_NODE_WIDTH / 2 : index * 40;
    const y = pos && Number.isFinite(pos.y) ? pos.y - ONTOLOGY_NODE_HEIGHT / 2 : index * 40;
    const parentCount = parentCounts.get(node.id) ?? 0;

    return {
      id: node.id,
      type: 'ontologyNode',
      position: { x, y },
      width: ONTOLOGY_NODE_WIDTH,
      height: ONTOLOGY_NODE_HEIGHT,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      data: {
        label: `${node.name} (L${node.level})`,
        name: node.name,
        level: node.level,
        stereotype: node.stereotype,
        parentCount,
        childCount: childCounts.get(node.id) ?? 0,
        isShared: node.isShared ?? parentCount > 1,
        direction,
        isDimmed: Boolean(node.isDimmed),
      },
    };
  });

  return { nodes, edges };
}

export function buildOntologyDagLayout(
  objects: readonly Pick<
    DomainTreeNode,
    'id' | 'name' | 'level' | 'stereotype' | 'parentIds' | 'childIds'
  >[] = WHITE_CAVES_MASTER_TREE,
  relationships?: readonly OntologyRelationship[],
  direction: OntologyLayoutDirection = 'TB'
): { nodes: Node[]; edges: Edge[] } {
  const dedupedById = new Map<
    string,
    Pick<DomainTreeNode, 'id' | 'name' | 'level' | 'stereotype' | 'parentIds' | 'childIds'>
  >();
  for (const obj of objects) {
    if (obj.id && !dedupedById.has(obj.id)) {
      dedupedById.set(obj.id, obj);
    }
  }

  const visibleNodes = Array.from(dedupedById.values());
  const visibleIds = new Set(visibleNodes.map(n => n.id));
  const nodeById = new Map(visibleNodes.map(n => [n.id, n]));

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 48, ranksep: 80 });

  for (const node of visibleNodes) {
    g.setNode(node.id, { width: ONTOLOGY_NODE_WIDTH, height: ONTOLOGY_NODE_HEIGHT });
  }

  const rawRels: OntologyRelationship[] = relationships
    ? [...relationships]
    : visibleNodes.flatMap(n => n.childIds.map(childId => ({ source: n.id, target: childId })));

  const edges: Edge[] = [];
  const seenEdges = new Set<string>();

  for (const rel of rawRels) {
    if (!visibleIds.has(rel.source) || !visibleIds.has(rel.target) || rel.source === rel.target) {
      continue;
    }
    const edgeId = `${rel.source}->${rel.target}`;
    if (seenEdges.has(edgeId)) continue;
    seenEdges.add(edgeId);

    g.setEdge(rel.source, rel.target);
    const target = nodeById.get(rel.target);
    const isShared = target ? target.parentIds.length > 1 : false;
    edges.push({
      id: edgeId,
      source: rel.source,
      target: rel.target,
      animated: isShared,
      style: isShared
        ? { stroke: '#EF4444', strokeDasharray: '5 4', strokeWidth: 1.8 }
        : { stroke: '#64748B', strokeWidth: 1.5 },
    });
  }

  if (visibleNodes.length > 0) {
    dagre.layout(g);
  }

  const isHorizontal = direction === 'LR';
  const nodes: Node[] = visibleNodes.map((node, index) => {
    const pos = g.node(node.id);
    const x = pos && Number.isFinite(pos.x) ? pos.x - ONTOLOGY_NODE_WIDTH / 2 : index * 40;
    const y = pos && Number.isFinite(pos.y) ? pos.y - ONTOLOGY_NODE_HEIGHT / 2 : index * 40;
    const isShared = node.parentIds.length > 1;

    return {
      id: node.id,
      type: 'ontologyNode',
      position: { x, y },
      width: ONTOLOGY_NODE_WIDTH,
      height: ONTOLOGY_NODE_HEIGHT,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      data: {
        label: `${node.name} (L${node.level})`,
        name: node.name,
        level: node.level,
        stereotype: node.stereotype,
        parentCount: node.parentIds.length,
        childCount: node.childIds.length,
        isShared,
        direction,
        isDimmed: false,
      },
    };
  });

  return { nodes, edges };
}

export function filterOntologyGraph(
  nodes: readonly Node[],
  edges: readonly Edge[],
  query = '',
  layerFilter?: number
): { nodes: Node[]; edges: Edge[] } {
  const normalizedQuery = query.trim().toLowerCase();

  const filteredNodes = nodes.filter(node => {
    if (layerFilter !== undefined && typeof node.data?.level === 'number') {
      if (node.data.level > layerFilter) return false;
    }
    return true;
  });

  const visibleIds = new Set(filteredNodes.map(n => n.id));
  const filteredEdges = edges.filter(
    edge => visibleIds.has(edge.source) && visibleIds.has(edge.target)
  );

  const mappedNodes = filteredNodes.map(node => {
    const name = String(node.data?.name ?? '').toLowerCase();
    const stereotype = String(node.data?.stereotype ?? '').toLowerCase();
    const matchesQuery =
      !normalizedQuery ||
      name.includes(normalizedQuery) ||
      node.id.toLowerCase().includes(normalizedQuery) ||
      stereotype.includes(normalizedQuery);

    return {
      ...node,
      data: {
        ...node.data,
        isDimmed: !matchesQuery,
      },
    };
  });

  return { nodes: mappedNodes, edges: filteredEdges };
}
