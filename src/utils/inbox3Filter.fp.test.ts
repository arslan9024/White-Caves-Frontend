// src/utils/inbox3Filter.fp.test.ts
import { describe, expect, it } from 'vitest';
import { computeInbox3HeatCounts, filterInbox3Threads } from './inbox3Filter.fp';

const SAMPLE = [
  { id: '1', phoneDigits: '971505760056', heatTier: 'HOT' as const, unreadCount: 2 },
  { id: '2', phoneDigits: '971505110636', heatTier: 'ICE_COLD' as const, unreadCount: 0 },
  { id: '3', phoneDigits: '971505110636', heatTier: 'WARM' as const, unreadCount: 1 },
];

describe('inbox3Filter.fp', () => {
  it('filters by phoneDigits and heatTier', () => {
    expect(filterInbox3Threads(SAMPLE, 'ALL', 'ALL')).toHaveLength(3);
    expect(filterInbox3Threads(SAMPLE, '971505110636', 'ALL')).toHaveLength(2);
    expect(filterInbox3Threads(SAMPLE, '971505110636', 'WARM').map(t => t.id)).toEqual(['3']);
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
