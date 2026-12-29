import { describe, it, expect } from 'vitest';
import {
  filterInbox3Threads,
  computeInbox3FilterCounts,
  maskSensitivePreview,
  type Inbox3FilterableThread,
} from './inbox3ThreadMeta.fp';

describe('inbox3ThreadMeta.fp', () => {
  const threads: Inbox3FilterableThread[] = [
    { id: '1', phoneDigits: '971505760056', leadHeatTier: 'HOT', unreadCount: 2 },
    { id: '2', phoneDigits: '971505760056', leadHeatTier: 'WARM', unreadCount: 0 },
    { id: '3', phoneDigits: '971505110636', leadHeatTier: 'ICE_COLD', unreadCount: 5 },
    { id: '4', phoneDigits: '971505110636', leadHeatTier: 'COLD', unreadCount: 1 },
  ];

  it('filters by phoneDigits and leadHeatTier', () => {
    expect(
      filterInbox3Threads(threads, { selectedPhoneDigits: '971505760056' }).map(t => t.id)
    ).toEqual(['1', '2']);
    expect(filterInbox3Threads(threads, { selectedHeatTier: 'HOT' }).map(t => t.id)).toEqual(['1']);
    expect(
      filterInbox3Threads(threads, {
        selectedPhoneDigits: '971505110636',
        selectedHeatTier: 'COLD',
      }).map(t => t.id)
    ).toEqual(['4']);
  });

  it('computes accurate per-SIM and per-heat-tier counts', () => {
    const counts = computeInbox3FilterCounts(threads);
    expect(counts.total).toBe(4);
    expect(counts.unread).toBe(8);
    expect(counts.bySim['971505760056']).toEqual({ total: 2, unread: 2 });
    expect(counts.bySim['971505110636']).toEqual({ total: 2, unread: 6 });
    expect(counts.byHeatTier.HOT).toEqual({ total: 1, unread: 2 });
    expect(counts.byHeatTier.ICE_COLD).toEqual({ total: 1, unread: 5 });
  });

  it('masks sensitive property and phone identifiers per AEG-043-P', () => {
    const raw = 'Call +971501234567 about doorNumber: 12A plotNumber=998 dewaPremiseNo: 12345';
    const masked = maskSensitivePreview(raw);
    expect(masked).not.toContain('971501234567');
    expect(masked).toContain('doorNumber: [MASKED]');
    expect(masked).toContain('plotNumber: [MASKED]');
    expect(masked).toContain('dewaPremiseNo: [MASKED]');
  });
});
