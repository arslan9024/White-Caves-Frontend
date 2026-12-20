/**
 * @file src/features/architecture-tree/architectureTreeLayout.fp.test.ts
 * @description Unit tests for buildReactFlowElements pure Dagre layout builder
 * @compliance AEG-062 (Co-located unit test)
 */
import { describe, expect, it } from 'vitest';
import { buildReactFlowElements } from './architectureTreeLayout.fp';

describe('buildReactFlowElements', () => {
  it('returns nodes and edges for ALL towers with departments expanded', () => {
    const { nodes, edges } = buildReactFlowElements('ALL', true);
    expect(nodes.length).toBeGreaterThan(0);
    expect(edges.length).toBeGreaterThan(0);

    for (const node of nodes) {
      expect(typeof node.position.x).toBe('number');
      expect(typeof node.position.y).toBe('number');
      expect(Number.isFinite(node.position.x)).toBe(true);
      expect(Number.isFinite(node.position.y)).toBe(true);
    }

    const nodeIds = new Set(nodes.map(n => n.id));
    for (const edge of edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
    }
  });

  it('hides department child entities when departmentsExpanded is false', () => {
    const expanded = buildReactFlowElements('ALL', true);
    const collapsed = buildReactFlowElements('ALL', false);
    expect(collapsed.nodes.length).toBeLessThan(expanded.nodes.length);
  });

  it('filters out AICC_SANCTUM nodes when towerFilter is THE_HUB', () => {
    const { nodes } = buildReactFlowElements('THE_HUB', true);
    const ids = new Set(nodes.map(n => n.id));
    expect(ids.has('AICC_SANCTUM')).toBe(false);
    expect(ids.has('SOVEREIGN_COUNCIL')).toBe(false);
  });

  it('filters out THE_HUB nodes when towerFilter is AICC_SANCTUM', () => {
    const { nodes } = buildReactFlowElements('AICC_SANCTUM', true);
    const ids = new Set(nodes.map(n => n.id));
    expect(ids.has('THE_HUB')).toBe(false);
    expect(ids.has('FLOOR_13_EXEC')).toBe(false);
  });
});
