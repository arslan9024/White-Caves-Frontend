/**
 * @file src/utils/ontologyActorActionLayout.fp.ts
 * @description Pure Dagre layout builders for /server-status/ontology/actors and /actions
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP)
 */
import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import type { OntologyActionNode, OntologyActorNode } from './ontologyApi.fp';
import type { OntologyLayoutDirection } from './ontologyTreeLayout.fp';

const NODE_WIDTH = 260;
const NODE_HEIGHT = 72;

interface GraphNodeSeed {
  id: string;
  name: string;
  level: 0 | 1 | 2 | 3 | 4;
  stereotype: 'ROOT' | 'BRANCH' | 'REGISTRY_CONTAINER' | 'DOMAIN_ENTITY' | 'TIER_NODE';
  isShared: boolean;
  isDimmed: boolean;
}

function layoutSeedGraph(
  nodeSeeds: Map<string, GraphNodeSeed>,
  edgePairs: Array<{ source: string; target: string; animated?: boolean }>,
  direction: OntologyLayoutDirection
): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 48, ranksep: 80 });

  const parentCounts = new Map<string, number>();
  const childCounts = new Map<string, number>();

  for (const seed of nodeSeeds.values()) {
    g.setNode(seed.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    parentCounts.set(seed.id, 0);
    childCounts.set(seed.id, 0);
  }

  const edges: Edge[] = [];
  const seenEdges = new Set<string>();
  for (const pair of edgePairs) {
    if (pair.source === pair.target) continue;
    if (!nodeSeeds.has(pair.source) || !nodeSeeds.has(pair.target)) continue;
    const edgeId = `${pair.source}->${pair.target}`;
    if (seenEdges.has(edgeId)) continue;
    seenEdges.add(edgeId);

    g.setEdge(pair.source, pair.target);
    childCounts.set(pair.source, (childCounts.get(pair.source) ?? 0) + 1);
    parentCounts.set(pair.target, (parentCounts.get(pair.target) ?? 0) + 1);

    const isShared = Boolean(pair.animated);
    edges.push({
      id: edgeId,
      source: pair.source,
      target: pair.target,
      animated: isShared,
      style: isShared
        ? { stroke: '#EF4444', strokeDasharray: '5 4', strokeWidth: 1.8 }
        : { stroke: '#64748B', strokeWidth: 1.5 },
    });
  }

  dagre.layout(g);

  const nodes: Node[] = Array.from(nodeSeeds.values()).map((seed, index) => {
    const pos = g.node(seed.id);
    const rawX = pos && Number.isFinite(pos.x) ? pos.x - NODE_WIDTH / 2 : index * 40;
    const rawY = pos && Number.isFinite(pos.y) ? pos.y - NODE_HEIGHT / 2 : index * 40;

    return {
      id: seed.id,
      type: 'ontologyNode',
      position: { x: rawX, y: rawY },
      data: {
        label: `${seed.name} (L${seed.level})`,
        name: seed.name,
        level: seed.level,
        stereotype: seed.stereotype,
        parentCount: parentCounts.get(seed.id) ?? 0,
        childCount: childCounts.get(seed.id) ?? 0,
        isShared: seed.isShared,
        isDimmed: seed.isDimmed,
      },
    };
  });

  return { nodes, edges };
}

export function buildActorFlowElements(
  actors: readonly OntologyActorNode[],
  searchQuery = '',
  direction: OntologyLayoutDirection = 'TB'
): { nodes: Node[]; edges: Edge[] } {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const nodeSeeds = new Map<string, GraphNodeSeed>();
  const edgePairs: Array<{ source: string; target: string; animated?: boolean }> = [];

  for (const actor of actors) {
    if (nodeSeeds.has(actor.id)) continue;

    const branchId = `branch:${actor.branch}`;
    if (!nodeSeeds.has(branchId)) {
      nodeSeeds.set(branchId, {
        id: branchId,
        name: actor.branch.replace(/_/g, ' '),
        level: 1,
        stereotype: 'BRANCH',
        isShared: actor.branch === 'SHARED',
        isDimmed: false,
      });
    }

    const deptId = `dept:${actor.branch}:${actor.departmentId}`;
    if (!nodeSeeds.has(deptId)) {
      nodeSeeds.set(deptId, {
        id: deptId,
        name: actor.departmentId,
        level: 2,
        stereotype: 'REGISTRY_CONTAINER',
        isShared: actor.branch === 'SHARED',
        isDimmed: false,
      });
    }

    const matchesQuery =
      !normalizedQuery ||
      actor.name.toLowerCase().includes(normalizedQuery) ||
      actor.jobRoleId.toLowerCase().includes(normalizedQuery) ||
      actor.departmentId.toLowerCase().includes(normalizedQuery) ||
      actor.actorType.toLowerCase().includes(normalizedQuery);

    nodeSeeds.set(actor.id, {
      id: actor.id,
      name: actor.name,
      level: 3,
      stereotype: actor.privacyClearanceTier === 'CONFIDENTIAL' ? 'TIER_NODE' : 'DOMAIN_ENTITY',
      isShared: actor.branch === 'SHARED',
      isDimmed: !matchesQuery,
    });

    edgePairs.push({ source: branchId, target: deptId, animated: actor.branch === 'SHARED' });
    edgePairs.push({ source: deptId, target: actor.id, animated: actor.branch === 'SHARED' });
  }

  return layoutSeedGraph(nodeSeeds, edgePairs, direction);
}

export function buildActionFlowElements(
  actions: readonly OntologyActionNode[],
  searchQuery = '',
  direction: OntologyLayoutDirection = 'LR'
): { nodes: Node[]; edges: Edge[] } {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const nodeSeeds = new Map<string, GraphNodeSeed>();
  const edgePairs: Array<{ source: string; target: string; animated?: boolean }> = [];

  for (const action of actions) {
    if (nodeSeeds.has(action.id)) continue;

    const matchesQuery =
      !normalizedQuery ||
      action.name.toLowerCase().includes(normalizedQuery) ||
      action.id.toLowerCase().includes(normalizedQuery) ||
      action.actionType.toLowerCase().includes(normalizedQuery) ||
      action.targetObjectId.toLowerCase().includes(normalizedQuery) ||
      action.auditEventOutput.toLowerCase().includes(normalizedQuery) ||
      action.initiatorActorRoles.some(role => role.toLowerCase().includes(normalizedQuery));

    nodeSeeds.set(action.id, {
      id: action.id,
      name: action.name,
      level: 2,
      stereotype: 'DOMAIN_ENTITY',
      isShared: action.guardrailRules.length > 1,
      isDimmed: !matchesQuery,
    });

    const targetId = `target:${action.targetObjectId}`;
    if (!nodeSeeds.has(targetId)) {
      nodeSeeds.set(targetId, {
        id: targetId,
        name: action.targetObjectId,
        level: 3,
        stereotype: 'REGISTRY_CONTAINER',
        isShared: false,
        isDimmed: !matchesQuery,
      });
    }

    const auditId = `audit:${action.auditEventOutput}`;
    if (!nodeSeeds.has(auditId)) {
      nodeSeeds.set(auditId, {
        id: auditId,
        name: action.auditEventOutput,
        level: 4,
        stereotype: 'ROOT',
        isShared: false,
        isDimmed: !matchesQuery,
      });
    }

    for (const role of action.initiatorActorRoles) {
      const roleId = `role:${role}`;
      if (!nodeSeeds.has(roleId)) {
        nodeSeeds.set(roleId, {
          id: roleId,
          name: role,
          level: 1,
          stereotype: 'TIER_NODE',
          isShared: false,
          isDimmed: !matchesQuery,
        });
      }
      edgePairs.push({ source: roleId, target: action.id, animated: true });
    }

    edgePairs.push({ source: action.id, target: targetId });
    edgePairs.push({ source: targetId, target: auditId });
  }

  return layoutSeedGraph(nodeSeeds, edgePairs, direction);
}
