// src/pages/serverStatus/leadFunnelMetrics.fp.ts
import type { Dh2CampaignPart } from './tuiCampaigns.fp';

export interface LeadFunnelStage {
  key: 'ICE_COLD' | 'COLD' | 'WARM' | 'HOT' | 'DEAL';
  label: string;
  count: number;
  conversionPct: number;
  description: string;
}

export interface LeadFunnelSummary {
  stages: LeadFunnelStage[];
  projectedDeals: number;
  overallConversionPct: number;
}

/**
 * Pure FP calculation of the Lead-to-Deal Funnel:
 * Deals = N_ice_cold * R_contact * R_cold * R_warm * R_hot * R_close
 */
export function computeLeadFunnelSummary(
  parts: Dh2CampaignPart[],
  queueCount: number
): LeadFunnelSummary {
  const part1 = parts.find(p => p.id === 'dh2-part-1');
  const part8 = parts.find(p => p.id === 'dh2-part-8');
  const part6 = parts.find(p => p.id === 'dh2-part-6');

  const iceColdTotal = (part1?.totalCount ?? 320) + (part8?.totalCount ?? 148) + queueCount;
  const contacted = (part1?.sentCount ?? 0) + (part8?.sentCount ?? 0);
  const coldCount = Math.max(contacted, Math.round(iceColdTotal * 0.2));
  const warmCount = Math.max(part6?.sentCount ?? 0, Math.round(coldCount * 0.35));
  const hotCount = Math.round(warmCount * 0.4);
  const dealCount = Math.round(hotCount * 0.25);

  const pct = (num: number, den: number) => (den > 0 ? Math.round((num / den) * 1000) / 10 : 0);

  return {
    stages: [
      {
        key: 'ICE_COLD',
        label: 'Ice Cold (Sheet)',
        count: iceColdTotal,
        conversionPct: 100,
        description: 'Never contacted owners',
      },
      {
        key: 'COLD',
        label: 'Cold (Greeted)',
        count: coldCount,
        conversionPct: pct(coldCount, iceColdTotal),
        description: 'Contacted / replied',
      },
      {
        key: 'WARM',
        label: 'Warm (Call/Qual)',
        count: warmCount,
        conversionPct: pct(warmCount, coldCount),
        description: 'Phone call & qualified',
      },
      {
        key: 'HOT',
        label: 'Hot (Viewing)',
        count: hotCount,
        conversionPct: pct(hotCount, warmCount),
        description: 'Viewing / RERA valuation',
      },
      {
        key: 'DEAL',
        label: 'Deals (Closed)',
        count: dealCount,
        conversionPct: pct(dealCount, hotCount),
        description: 'Signed Ejari / MOU',
      },
    ],
    projectedDeals: dealCount,
    overallConversionPct: pct(dealCount, iceColdTotal),
  };
}
