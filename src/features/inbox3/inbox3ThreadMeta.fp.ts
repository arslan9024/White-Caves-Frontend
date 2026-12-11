/**
 * Pure FP helpers for Inbox3 Lead Heat, DH2 Campaign Tags, & AEG-043-P Privacy Masking.
 */

export type LeadHeatTier = 'ICE_COLD' | 'COLD' | 'WARM' | 'HOT';

export interface SimFleetPill {
  id: string;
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

export function formatLastReplyTime(isoOrMs?: string | number | null): string {
  if (!isoOrMs) return '—';
  const d = new Date(isoOrMs);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function extractDh2CampaignTag(tags?: string[]): string | null {
  if (!Array.isArray(tags)) return null;
  const match = tags.find(t => /dh2/i.test(t));
  return match ?? null;
}
