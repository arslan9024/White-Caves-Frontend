/**
 * @file src/features/server-status/ontology/ontologyActorActionMappers.fp.ts
 * @description Pure FP adapters mapping Actors & Actions onto the generic Dagre DAG layout engine
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP)
 */
import type { Edge, Node } from '@xyflow/react';
import type { OntologyActionNode, OntologyActorNode } from '../../../utils/ontologyApi.fp';
import {
  buildGenericOntologyDagLayout,
  type OntologyDagNodeSeed,
  type OntologyLayoutDirection,
  type OntologyRelationship,
} from './ontologyGraphLayout.fp';

export function buildActorOntologyDag(
  actors: readonly OntologyActorNode[],
  searchQuery = '',
  direction: OntologyLayoutDirection = 'TB'
): { nodes: Node[]; edges: Edge[] } {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const seeds = new Map<string, OntologyDagNodeSeed>();
  const relationships: OntologyRelationship[] = [];

  for (const actor of actors) {
    if (seeds.has(actor.id)) continue;

    const branchId = `branch:${actor.branch}`;
    if (!seeds.has(branchId)) {
      seeds.set(branchId, {
        id: branchId,
        name: actor.branch.replace(/_/g, ' '),
        level: 1,
        stereotype: 'BRANCH',
        isShared: actor.branch === 'SHARED',
        isDimmed: false,
      });
    }

    const deptId = `dept:${actor.branch}:${actor.departmentId}`;
    if (!seeds.has(deptId)) {
      seeds.set(deptId, {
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

    seeds.set(actor.id, {
      id: actor.id,
      name: actor.name,
      level: 3,
      stereotype: actor.privacyClearanceTier === 'CONFIDENTIAL' ? 'TIER_NODE' : 'DOMAIN_ENTITY',
      isShared: actor.branch === 'SHARED',
      isDimmed: !matchesQuery,
    });

    relationships.push({
      source: branchId,
      target: deptId,
      animated: actor.branch === 'SHARED',
    });
    relationships.push({
      source: deptId,
      target: actor.id,
      animated: actor.branch === 'SHARED',
    });
  }

  return buildGenericOntologyDagLayout(Array.from(seeds.values()), relationships, direction);
}

export function buildActionOntologyDag(
  actions: readonly OntologyActionNode[],
  searchQuery = '',
  direction: OntologyLayoutDirection = 'LR'
): { nodes: Node[]; edges: Edge[] } {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const seeds = new Map<string, OntologyDagNodeSeed>();
  const relationships: OntologyRelationship[] = [];

  for (const action of actions) {
    if (seeds.has(action.id)) continue;

    const matchesQuery =
      !normalizedQuery ||
      action.name.toLowerCase().includes(normalizedQuery) ||
      action.id.toLowerCase().includes(normalizedQuery) ||
      action.actionType.toLowerCase().includes(normalizedQuery) ||
      action.targetObjectId.toLowerCase().includes(normalizedQuery) ||
      action.auditEventOutput.toLowerCase().includes(normalizedQuery) ||
      action.initiatorActorRoles.some(role => role.toLowerCase().includes(normalizedQuery));

    seeds.set(action.id, {
      id: action.id,
      name: action.name,
      level: 2,
      stereotype: 'DOMAIN_ENTITY',
      isShared: action.guardrailRules.length > 1,
      isDimmed: !matchesQuery,
    });

    const targetId = `target:${action.targetObjectId}`;
    if (!seeds.has(targetId)) {
      seeds.set(targetId, {
        id: targetId,
        name: action.targetObjectId,
        level: 3,
        stereotype: 'REGISTRY_CONTAINER',
        isShared: false,
        isDimmed: !matchesQuery,
      });
    }

    const auditId = `audit:${action.auditEventOutput}`;
    if (!seeds.has(auditId)) {
      seeds.set(auditId, {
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
      if (!seeds.has(roleId)) {
        seeds.set(roleId, {
          id: roleId,
          name: role,
          level: 1,
          stereotype: 'TIER_NODE',
          isShared: false,
          isDimmed: !matchesQuery,
        });
      }
      relationships.push({ source: roleId, target: action.id, animated: true });
    }

    relationships.push({ source: action.id, target: targetId });
    relationships.push({ source: targetId, target: auditId });
  }

  return buildGenericOntologyDagLayout(Array.from(seeds.values()), relationships, direction);
}
