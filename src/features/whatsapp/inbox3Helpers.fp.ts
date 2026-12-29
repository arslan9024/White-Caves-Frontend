// src/features/whatsapp/inbox3Helpers.fp.ts (< 350 lines | AEG-042)
export interface InboxThread {
  readonly threadId: string;
  readonly phoneDigits: string;
  readonly heatTier: 'ICE_COLD' | 'COLD' | 'WARM' | 'HOT';
  readonly maskedPhone: string;
  readonly muteUntilIso: string | null;
}

export function formatMuteRemaining(
  muteUntilIso: string | null,
  nowMs: number = Date.now()
): string {
  if (!muteUntilIso) return '';
  const diffMs = Date.parse(muteUntilIso) - nowMs;
  if (Number.isNaN(diffMs) || diffMs <= 0) return '';
  const mins = Math.ceil(diffMs / 60_000);
  return `Bot Muted (${mins}m)`;
}

export function filterThreadsBySimAndHeat(
  threads: readonly InboxThread[],
  simFilter: string,
  heatFilter: string
): readonly InboxThread[] {
  return threads.filter(t => {
    const simOk = simFilter === 'ALL' || t.phoneDigits === simFilter;
    const heatOk = heatFilter === 'ALL' || t.heatTier === heatFilter;
    return simOk && heatOk;
  });
}
