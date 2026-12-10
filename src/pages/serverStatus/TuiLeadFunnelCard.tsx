// src/pages/serverStatus/TuiLeadFunnelCard.tsx
import React, { useMemo } from 'react';
import { Flame, Snowflake, PhoneCall, TrendingUp, Award } from 'lucide-react';
import type { Dh2CampaignPart } from './tuiCampaigns.fp';
import { computeLeadFunnelSummary, type LeadFunnelStage } from './leadFunnelMetrics.fp';

interface TuiLeadFunnelCardProps {
  parts: Dh2CampaignPart[];
  queueCount: number;
}

const STAGE_ICONS: Record<LeadFunnelStage['key'], React.ReactNode> = {
  ICE_COLD: <Snowflake className="w-4 h-4 text-sky-400" />,
  COLD: <TrendingUp className="w-4 h-4 text-blue-400" />,
  WARM: <PhoneCall className="w-4 h-4 text-amber-400" />,
  HOT: <Flame className="w-4 h-4 text-red-500" />,
  DEAL: <Award className="w-4 h-4 text-emerald-400" />,
};

export const TuiLeadFunnelCard: React.FC<TuiLeadFunnelCardProps> = React.memo(
  ({ parts, queueCount }) => {
    const summary = useMemo(() => computeLeadFunnelSummary(parts, queueCount), [parts, queueCount]);

    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Lead-to-Deal Funnel &amp; Performance Counter
            </h3>
            <p className="text-xs text-slate-400">
              Formula: Deals = Ice Cold × Contact × Cold × Warm (Call) × Hot (Viewing) × Close
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded bg-emerald-500/15 px-2 py-1 font-medium text-emerald-300">
              Projected Deals: {summary.projectedDeals}
            </span>
            <span className="rounded bg-slate-800 px-2 py-1 text-slate-300">
              End-to-End: {summary.overallConversionPct}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {summary.stages.map(stage => (
            <div
              key={stage.key}
              className="rounded border border-slate-800 bg-slate-950/70 p-2.5 space-y-1"
            >
              <div className="flex items-center justify-between">
                {STAGE_ICONS[stage.key]}
                <span className="text-[11px] font-mono text-slate-400">{stage.conversionPct}%</span>
              </div>
              <div className="text-lg font-bold text-white font-mono">{stage.count}</div>
              <div className="text-xs font-medium text-slate-200">{stage.label}</div>
              <div className="text-[11px] text-slate-500">{stage.description}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
);
