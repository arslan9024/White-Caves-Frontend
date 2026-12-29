// src/utils/inbox3Filter.fp.ts
// Pure FP SIM & Heat-tier filter and badge count calculator for inbox3.

export type Inbox3HeatTier = 'ICE_COLD' | 'COLD' | 'WARM' | 'HOT';
export type Inbox3HeatFilter = 'ALL' | Inbox3HeatTier;

export interface Inbox3ThreadSummary {
  id: string;
  phoneDigits: string;
  heatTier: Inbox3HeatTier;
  unreadCount: number;
}

export function filterInbox3Threads<T extends Inbox3ThreadSummary>(
  threads: readonly T[],
  phoneDigitsFilter: string,
  heatFilter: Inbox3HeatFilter
): T[] {
  return threads.filter(t => {
    const simMatch = phoneDigitsFilter === 'ALL' || t.phoneDigits === phoneDigitsFilter;
    const heatMatch = heatFilter === 'ALL' || t.heatTier === heatFilter;
    return simMatch && heatMatch;
  });
}

export function computeInbox3HeatCounts(
  threads: readonly Inbox3ThreadSummary[]
): Record<Inbox3HeatFilter, number> {
  const counts: Record<Inbox3HeatFilter, number> = {
    ALL: threads.length,
    ICE_COLD: 0,
    COLD: 0,
    WARM: 0,
    HOT: 0,
  };
  for (const t of threads) {
    counts[t.heatTier] += 1;
  }
  return counts;
}
