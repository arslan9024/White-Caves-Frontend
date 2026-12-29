// src/components/WhatsApp/Inbox3ControlBar.tsx (< 200 lines | AEG-042 & AEG-056)
import React from 'react';
import { Flame, PauseCircle, Play, FlaskConical } from 'lucide-react';
import { maskPhoneDigitsForDisplay } from '../../../shared/domain/whatsappPhoneDigits.fp';

export interface Inbox3ControlBarProps {
  readonly phoneDigitsList: readonly string[];
  readonly simFilter: string;
  readonly heatFilter: string;
  readonly quietHoursActive: boolean;
  readonly onSimFilterChange: (phoneDigits: string) => void;
  readonly onHeatFilterChange: (heat: string) => void;
  readonly onRunDryRun: () => void;
  readonly onStartLiveDispatch: () => void;
}

const HEAT_TIERS = ['ALL', 'ICE_COLD', 'COLD', 'WARM', 'HOT'] as const;

export const Inbox3ControlBar: React.FC<Inbox3ControlBarProps> = ({
  phoneDigitsList,
  simFilter,
  heatFilter,
  quietHoursActive,
  onSimFilterChange,
  onHeatFilterChange,
  onRunDryRun,
  onStartLiveDispatch,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={simFilter}
        onChange={e => onSimFilterChange(e.target.value)}
        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
      >
        <option value="ALL">All SIMs</option>
        {phoneDigitsList.map(phoneDigits => (
          <option key={phoneDigits} value={phoneDigits}>
            {maskPhoneDigitsForDisplay(phoneDigits)}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1">
        {HEAT_TIERS.map(tier => (
          <button
            key={tier}
            type="button"
            onClick={() => onHeatFilterChange(tier)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
              heatFilter === tier
                ? 'bg-red-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {tier === 'HOT' && <Flame className="h-3 w-3" />}
            {tier}
          </button>
        ))}
      </div>
    </div>

    <div className="flex items-center gap-2">
      {quietHoursActive && (
        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          <PauseCircle className="h-3.5 w-3.5" /> Quiet Hours (21:00-09:00 GST)
        </span>
      )}
      <button
        type="button"
        onClick={onRunDryRun}
        className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
      >
        <FlaskConical className="h-3.5 w-3.5" /> Run Dry-Run Batch (5 Leads)
      </button>
      <button
        type="button"
        disabled={quietHoursActive}
        onClick={onStartLiveDispatch}
        className="inline-flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 font-semibold text-white hover:bg-red-600 disabled:opacity-40"
      >
        <Play className="h-3.5 w-3.5" /> Start Live Dispatch
      </button>
    </div>
  </div>
);
