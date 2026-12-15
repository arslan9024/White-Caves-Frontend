import { describe, expect, it } from 'vitest';
import { buildOntologyFlowElements } from '../ontologyTreeLayout.fp';

describe('ontologyTreeLayout.fp', () => {
  it('deduplicates multi-parent DAG nodes and edges without throwing', () => {
    const { nodes, edges } = buildOntologyFlowElements('ALL', 3, [
      {
        id: 'ROOT',
        name: 'Root',
        level: 0,
        stereotype: 'ROOT',
        parentIds: [],
        childIds: ['SHARED', 'SHARED'],
      },
      {
        id: 'ROOT',
        name: 'Root Duplicate',
        level: 0,
        stereotype: 'ROOT',
        parentIds: [],
        childIds: ['SHARED'],
      },
      {
        id: 'SHARED',
        name: 'Shared Node',
        level: 1,
        stereotype: 'MODULE',
        parentIds: ['ROOT', 'OTHER'],
        childIds: [],
      },
    ]);

    expect(nodes).toHaveLength(2);
    expect(edges).toHaveLength(1);
    expect(edges[0]?.animated).toBe(true);
  });

  it('produces finite coordinates for both TB and LR directions', () => {
    const tb = buildOntologyFlowElements('ALL', 2, undefined, '', 'TB');
    const lr = buildOntologyFlowElements('ALL', 2, undefined, '', 'LR');

    expect(tb.nodes.length).toBeGreaterThan(0);
    expect(lr.nodes.length).toBe(tb.nodes.length);

    for (const node of [...tb.nodes, ...lr.nodes]) {
      expect(Number.isFinite(node.position.x)).toBe(true);
      expect(Number.isFinite(node.position.y)).toBe(true);
    }
  });

  it('dims non-matching nodes when search query is provided', () => {
    const { nodes } = buildOntologyFlowElements('ALL', 2, undefined, 'AICC');
    const aicc = nodes.find(n => n.id === 'AICC_SANCTUM');
    const hub = nodes.find(n => n.id === 'THE_HUB');

    expect(aicc?.data.isDimmed).toBe(false);
    expect(hub?.data.isDimmed).toBe(true);
  });
});
