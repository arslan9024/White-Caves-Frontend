import { describe, expect, it } from 'vitest';
import { buildOntologyDagLayout, filterOntologyGraph } from '../ontologyGraphLayout.fp';

describe('ontologyGraphLayout.fp', () => {
  it('deduplicates nodes, filters dangling edges, and computes finite coordinates', () => {
    const objects = [
      {
        id: 'ROOT',
        name: 'White Caves',
        level: 0,
        stereotype: 'ROOT' as const,
        parentIds: [],
        childIds: ['HUB', 'MISSING_NODE'],
      },
      {
        id: 'ROOT',
        name: 'Duplicate Root',
        level: 0,
        stereotype: 'ROOT' as const,
        parentIds: [],
        childIds: [],
      },
      {
        id: 'HUB',
        name: 'The Hub',
        level: 1,
        stereotype: 'BRANCH' as const,
        parentIds: ['ROOT'],
        childIds: [],
      },
    ];

    const { nodes, edges } = buildOntologyDagLayout(objects, undefined, 'LR');

    expect(nodes).toHaveLength(2);
    expect(edges).toHaveLength(1);
    expect(edges[0]?.id).toBe('ROOT->HUB');

    for (const node of nodes) {
      expect(Number.isFinite(node.position.x)).toBe(true);
      expect(Number.isFinite(node.position.y)).toBe(true);
      expect(node.width).toBeGreaterThan(0);
      expect(node.height).toBeGreaterThan(0);
    }
  });

  it('filters nodes by layer and dims non-matching search queries', () => {
    const { nodes, edges } = buildOntologyDagLayout();
    const filtered = filterOntologyGraph(nodes, edges, 'hub', 1);

    expect(filtered.nodes.every(n => (n.data?.level as number) <= 1)).toBe(true);
    const hub = filtered.nodes.find(n => n.id === 'THE_HUB');
    expect(hub?.data?.isDimmed).toBe(false);
  });
});
