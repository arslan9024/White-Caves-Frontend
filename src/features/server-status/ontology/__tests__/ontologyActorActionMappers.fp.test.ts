import { describe, expect, it } from 'vitest';
import { Position } from '@xyflow/react';
import { buildActionOntologyDag, buildActorOntologyDag } from '../ontologyActorActionMappers.fp';

describe('ontologyActorActionMappers.fp', () => {
  it('maps actors into a TB DAG with finite coordinates and handle positions', () => {
    const { nodes, edges } = buildActorOntologyDag(
      [
        {
          id: 'ACTOR-1',
          name: 'AI Zoe',
          actorType: 'AI_AGENT',
          branch: 'AICC_SANCTUM',
          departmentId: 'DEPT-01',
          jobRoleId: 'COO-01',
          privacyClearanceTier: 'CONFIDENTIAL',
        },
      ],
      '',
      'TB'
    );

    expect(nodes).toHaveLength(3);
    expect(edges).toHaveLength(2);
    for (const node of nodes) {
      expect(Number.isFinite(node.position.x)).toBe(true);
      expect(Number.isFinite(node.position.y)).toBe(true);
      expect(node.sourcePosition).toBe(Position.Bottom);
      expect(node.targetPosition).toBe(Position.Top);
      expect(node.width).toBeGreaterThan(0);
      expect(node.height).toBeGreaterThan(0);
    }
  });

  it('maps actions into an LR DAG, dims non-matching queries, and handles empty input', () => {
    const empty = buildActionOntologyDag([], '', 'LR');
    expect(empty.nodes).toHaveLength(0);
    expect(empty.edges).toHaveLength(0);

    const { nodes, edges } = buildActionOntologyDag(
      [
        {
          id: 'ACT-1',
          name: 'Verify Ejari',
          actionType: 'STATUTORY_GATE',
          initiatorActorRoles: ['SUPERVISOR'],
          targetObjectId: 'EJARI_CONTRACT',
          guardrailRules: ['AEG-014', 'AEG-043-P'],
          auditEventOutput: 'EJARI_VERIFIED',
        },
      ],
      'nonexistent',
      'LR'
    );

    expect(nodes).toHaveLength(4);
    expect(edges).toHaveLength(3);
    for (const node of nodes) {
      expect(node.sourcePosition).toBe(Position.Right);
      expect(node.targetPosition).toBe(Position.Left);
      expect(node.data?.isDimmed).toBe(true);
    }
  });
});
