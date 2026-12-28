import { describe, expect, it, vi } from 'vitest';
import { fetchLifecycleTopology } from './lifecycleGovernance.service';
import { LifecycleGovernancePanel } from './LifecycleGovernancePanel';

describe('lifecycleGovernance.fp', () => {
  it('fetches lifecycle topology nodes from /api/governance/lifecycle', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        status: 'TOPOLOGY_READY',
        nodes: [
          {
            id: 'MD-01',
            parentId: null,
            rootId: 'MD-01',
            actorId: 'arslan-malik',
            stage: 'ACTIVE',
            ownScore: 100,
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const res = await fetchLifecycleTopology();
    expect(res.ok).toBe(true);
    expect(res.nodes).toHaveLength(1);
    expect(res.nodes[0].id).toBe('MD-01');
    expect(LifecycleGovernancePanel).toBeDefined();
  });
});
