/**
 * Pure FP helpers for Inbox3 Lead Heat, DH2 Campaign Tags, & AEG-043-P Privacy Masking.
 */

export type LeadHeatTier = 'ICE_COLD' | 'COLD' | 'WARM' | 'HOT';

export interface SimFleetPill {
  phoneDigits: string;
  label: string;
  phone: string;
  status: 'READY' | 'QR' | 'OFFLINE';
  isHighlighted?: boolean;
}

export const LEAD_HEAT_STYLES: Record<LeadHeatTier, { label: string; badgeClass: string }> = {
  ICE_COLD: { label: 'ICE COLD', badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  COLD: { label: 'COLD', badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30' },
  WARM: { label: 'WARM', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  HOT: { label: 'HOT', badgeClass: 'bg-red-500/20 text-red-300 border-red-500/40' },
};

/**
 * AEG-043-P Public Privacy Law: masks sensitive property & owner contact identifiers in UI previews.
 */
export function maskSensitivePreview(text: string): string {
  if (!text) return '';
  return text
    .replace(/(\+971|05\d)\d{5,8}/g, m => `${m.slice(0, 5)}****${m.slice(-2)}`)
    .replace(
      /\b(doorNumber|plotNumber|sdNumber|municipalityNo|dewaPremiseNo)\s*[:=]\s*\S+/gi,
      '$1: [MASKED]'
    );
}

// @public-api
export function formatLastReplyTime(isoOrMs?: string | number | null): string {
  if (!isoOrMs) return '—';
  const d = new Date(isoOrMs);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// @public-api
export function extractDh2CampaignTag(tags?: string[]): string | null {
  if (!Array.isArray(tags)) return null;
  const match = tags.find(t => /dh2/i.test(t));
  return match ?? null;
}

export interface Inbox3FilterableThread {
  readonly id: string;
  readonly phoneDigits?: string | null;
  readonly leadHeatTier?: LeadHeatTier | null;
  readonly unreadCount?: number;
}

export function filterInbox3Threads<T extends Inbox3FilterableThread>(
  threads: readonly T[],
  criteria: {
    selectedPhoneDigits?: string | 'ALL';
    selectedHeatTier?: LeadHeatTier | 'ALL';
  }
): T[] {
  const { selectedPhoneDigits = 'ALL', selectedHeatTier = 'ALL' } = criteria;
  return threads.filter(t => {
    if (selectedPhoneDigits !== 'ALL' && t.phoneDigits !== selectedPhoneDigits) return false;
    if (selectedHeatTier !== 'ALL' && t.leadHeatTier !== selectedHeatTier) return false;
    return true;
  });
}

export interface Inbox3FilterCounts {
  readonly total: number;
  readonly unread: number;
  readonly bySim: Record<string, { total: number; unread: number }>;
  readonly byHeatTier: Record<LeadHeatTier, { total: number; unread: number }>;
}

export function computeInbox3FilterCounts(
  threads: readonly Inbox3FilterableThread[]
): Inbox3FilterCounts {
  const bySim: Record<string, { total: number; unread: number }> = {};
  const byHeatTier: Record<LeadHeatTier, { total: number; unread: number }> = {
    ICE_COLD: { total: 0, unread: 0 },
    COLD: { total: 0, unread: 0 },
    WARM: { total: 0, unread: 0 },
    HOT: { total: 0, unread: 0 },
  };
  let unread = 0;

  for (const t of threads) {
    const u = t.unreadCount ?? 0;
    unread += u;
    if (t.phoneDigits) {
      const curr = bySim[t.phoneDigits] ?? { total: 0, unread: 0 };
      bySim[t.phoneDigits] = { total: curr.total + 1, unread: curr.unread + u };
    }
    if (t.leadHeatTier && byHeatTier[t.leadHeatTier]) {
      byHeatTier[t.leadHeatTier] = {
        total: byHeatTier[t.leadHeatTier].total + 1,
        unread: byHeatTier[t.leadHeatTier].unread + u,
      };
    }
  }

  return { total: threads.length, unread, bySim, byHeatTier };
}
