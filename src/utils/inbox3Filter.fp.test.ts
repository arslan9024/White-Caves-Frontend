// src/utils/inbox3Filter.fp.test.ts
import { describe, expect, it } from 'vitest';
import { computeInbox3HeatCounts, filterInbox3Threads } from './inbox3Filter.fp';

const SAMPLE = [
  { id: '1', simId: 'MASTER', heatTier: 'HOT' as const, unreadCount: 2 },
  { id: '2', simId: 'SIM-07', heatTier: 'ICE_COLD' as const, unreadCount: 0 },
  { id: '3', simId: 'SIM-07', heatTier: 'WARM' as const, unreadCount: 1 },
];

describe('inbox3Filter.fp', () => {
  it('filters by simId and heatTier', () => {
    expect(filterInbox3Threads(SAMPLE, 'ALL', 'ALL')).toHaveLength(3);
    expect(filterInbox3Threads(SAMPLE, 'SIM-07', 'ALL')).toHaveLength(2);
    expect(filterInbox3Threads(SAMPLE, 'SIM-07', 'WARM').map(t => t.id)).toEqual(['3']);
  });

  it('computes live heat badge counts', () => {
    expect(computeInbox3HeatCounts(SAMPLE)).toEqual({
      ALL: 3,
      ICE_COLD: 1,
      COLD: 0,
      WARM: 1,
      HOT: 1,
    });
  });
});
