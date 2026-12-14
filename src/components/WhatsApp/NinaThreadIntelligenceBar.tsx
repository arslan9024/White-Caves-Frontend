// src/components/whatsapp/NinaThreadIntelligenceBar.tsx (< 200 lines | AEG-042 & AEG-056)
import React from 'react';
import { Sparkles, Lock } from 'lucide-react';
import {
  formatHeatPromotionReason,
  formatMasterRoutingBadge,
  formatOutreachStepBadge,
  type LeadHeatTier,
  type OutreachStep,
} from '../../features/whatsapp/ninaStageUi.fp';
import { FleetHistoryPill } from './FleetHistoryPill';

export interface NinaThreadIntelligenceBarProps {
  readonly relationship: 'NEVER_CONTACTED' | 'PREVIOUSLY_CONTACTED';
  readonly priorSimCount: number;
  readonly outreachStep: OutreachStep;
  readonly heatTier: LeadHeatTier;
  readonly promotionReason: string;
}

export const NinaThreadIntelligenceBar: React.FC<NinaThreadIntelligenceBarProps> = ({
  relationship,
  priorSimCount,
  outreachStep,
  heatTier,
  promotionReason,
}) => {
  const stepBadge = formatOutreachStepBadge(outreachStep);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-red-500" />
        <FleetHistoryPill relationship={relationship} priorSimCount={priorSimCount} />
        <span
          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
            stepBadge.gated
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          {stepBadge.gated && <Lock className="h-3 w-3" />}
          {stepBadge.label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          {formatMasterRoutingBadge(heatTier)}
        </span>
        <span
          title={formatHeatPromotionReason(heatTier, promotionReason)}
          className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {heatTier}
        </span>
      </div>
    </div>
  );
};
