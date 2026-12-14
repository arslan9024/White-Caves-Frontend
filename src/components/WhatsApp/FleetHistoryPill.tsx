// src/components/whatsapp/FleetHistoryPill.tsx (< 150 lines | AEG-042 & AEG-056)
import React from 'react';
import { formatCrossFleetBadge } from '../../features/whatsapp/ninaStageUi.fp';

export interface FleetHistoryPillProps {
  readonly relationship: 'NEVER_CONTACTED' | 'PREVIOUSLY_CONTACTED';
  readonly priorSimCount: number;
}

export const FleetHistoryPill: React.FC<FleetHistoryPillProps> = ({
  relationship,
  priorSimCount,
}) => {
  const badge = formatCrossFleetBadge(relationship, priorSimCount);
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
        badge.tone === 'new'
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
          : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
      }`}
    >
      {badge.label}
    </span>
  );
};
