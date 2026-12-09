import { describe, expect, it } from 'vitest';
import { buildOrganogram5TierNodes, summarizeOrganogram5Tier } from './organogram5Tier';

describe('5-Tier Organogram (1-12-108-1296-11664)', () => {
  it('builds 13,081 nodes with exact 5,832 Active and 5,832 Vacant Level 4 Supervisors', () => {
    const nodes = buildOrganogram5TierNodes();
    const summary = summarizeOrganogram5Tier(nodes);

    expect(summary.total).toBe(13081);
    expect(summary.byLevel[0]).toBe(1);
    expect(summary.byLevel[1]).toBe(12);
    expect(summary.byLevel[2]).toBe(108);
    expect(summary.byLevel[3]).toBe(1296);
    expect(summary.byLevel[4]).toBe(11664);
    expect(summary.l4Active).toBe(5832);
    expect(summary.l4Vacant).toBe(5832);
  });
});
