/**
 * @file src/utils/__tests__/ontologyActorActionLayout.fp.test.ts
 * @description Unit tests for actor & action Dagre layout builders
 */
import { describe, expect, it } from 'vitest';
import { buildActionFlowElements, buildActorFlowElements } from '../ontologyActorActionLayout.fp';
import type { OntologyActionNode, OntologyActorNode } from '../ontologyApi.fp';

describe('ontologyActorActionLayout.fp', () => {
  it('builds deduplicated actor hierarchy nodes and edges', () => {
    const actors: OntologyActorNode[] = [
      {
        id: 'actor-1',
        name: 'AI Zoe',
        actorType: 'AI_COO',
        branch: 'AICC_SANCTUM',
        departmentId: 'DEPT-01',
        userRoleId: 'COO',
        jobRoleId: 'COO-01',
        privacyClearanceTier: 'CONFIDENTIAL',
      },
      {
        id: 'actor-1',
        name: 'AI Zoe',
        actorType: 'AI_COO',
        branch: 'AICC_SANCTUM',
        departmentId: 'DEPT-01',
        userRoleId: 'COO',
        jobRoleId: 'COO-01',
        privacyClearanceTier: 'CONFIDENTIAL',
      },
    ];

    const { nodes, edges } = buildActorFlowElements(actors, '', 'TB');
    expect(nodes.some(n => n.id === 'actor-1')).toBe(true);
    expect(nodes.some(n => n.id === 'branch:AICC_SANCTUM')).toBe(true);
    expect(nodes.some(n => n.id === 'dept:AICC_SANCTUM:DEPT-01')).toBe(true);
    expect(edges).toHaveLength(2);
    expect(nodes.every(n => Number.isFinite(n.position.x) && Number.isFinite(n.position.y))).toBe(
      true
    );
  });

  it('builds deduplicated action pipeline DAG nodes and edges', () => {
    const actions: OntologyActionNode[] = [
      {
        id: 'ACT-01',
        name: 'Approve Ejari',
        actionType: 'RUP_TASK',
        initiatorActorRoles: ['SUP-01', 'MGR-01'],
        targetObjectId: 'EJARI_CONTRACT',
        guardrailRules: ['DLD_IDEMPOTENCY', 'VAT_5PCT'],
        auditEventOutput: 'EJARI_APPROVED',
      },
    ];

    const { nodes, edges } = buildActionFlowElements(actions, '', 'LR');
    expect(nodes.some(n => n.id === 'ACT-01')).toBe(true);
    expect(nodes.some(n => n.id === 'role:SUP-01')).toBe(true);
    expect(nodes.some(n => n.id === 'target:EJARI_CONTRACT')).toBe(true);
    expect(nodes.some(n => n.id === 'audit:EJARI_APPROVED')).toBe(true);
    expect(edges).toHaveLength(4);
    expect(nodes.every(n => Number.isFinite(n.position.x) && Number.isFinite(n.position.y))).toBe(
      true
    );
  });
});
