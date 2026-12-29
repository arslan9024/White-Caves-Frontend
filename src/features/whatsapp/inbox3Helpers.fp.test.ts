import { describe, it, expect } from 'vitest';
import {
  filterThreadsBySimAndHeat,
  formatMuteRemaining,
  type InboxThread,
} from './inbox3Helpers.fp';

describe('inbox3Helpers.fp', () => {
  it('formats remaining bot mute minutes', () => {
    const now = Date.parse('2026-12-14T10:00:00.000Z');
    expect(formatMuteRemaining('2026-12-14T10:30:00.000Z', now)).toBe('Bot Muted (30m)');
    expect(formatMuteRemaining('2026-12-14T09:59:00.000Z', now)).toBe('');
  });

  it('filters threads by phoneDigits and heat tier', () => {
    const threads: InboxThread[] = [
      {
        threadId: 't1',
        phoneDigits: '971501111111',
        heatTier: 'HOT',
        maskedPhone: '+97150***1111',
        muteUntilIso: null,
      },
      {
        threadId: 't2',
        phoneDigits: '971502222222',
        heatTier: 'COLD',
        maskedPhone: '+97150***2222',
        muteUntilIso: null,
      },
    ];
    expect(filterThreadsBySimAndHeat(threads, '971501111111', 'HOT')).toHaveLength(1);
    expect(filterThreadsBySimAndHeat(threads, 'ALL', 'ALL')).toHaveLength(2);
  });
});
