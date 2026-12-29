import React from 'react';
import {
  LEAD_HEAT_STYLES,
  type Inbox3FilterCounts,
  type LeadHeatTier,
  type SimFleetPill,
} from './inbox3ThreadMeta.fp';

interface Inbox3SimFilterBarProps {
  sims: SimFleetPill[];
  selectedPhoneDigits: string | 'ALL';
  onSelectSim: (phoneDigits: string | 'ALL') => void;
  selectedHeatTier?: LeadHeatTier | 'ALL';
  onSelectHeatTier?: (tier: LeadHeatTier | 'ALL') => void;
  counts?: Inbox3FilterCounts;
}

const HEAT_TIERS: LeadHeatTier[] = ['ICE_COLD', 'COLD', 'WARM', 'HOT'];

const STATUS_DOT: Record<SimFleetPill['status'], string> = {
  READY: 'bg-emerald-400',
  QR: 'bg-amber-400',
  OFFLINE: 'bg-slate-500',
};

// @public-api
export const Inbox3SimFilterBar: React.FC<Inbox3SimFilterBarProps> = ({
  sims,
  selectedPhoneDigits,
  onSelectSim,
  selectedHeatTier = 'ALL',
  onSelectHeatTier,
  counts,
}) => {
  return (
    <div className="flex flex-col gap-1.5 border-b border-slate-800 bg-slate-900/80 px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectSim('ALL')}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            selectedPhoneDigits === 'ALL'
              ? 'bg-red-500 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          All Fleet ({counts ? counts.total : sims.length})
        </button>
        {sims.map(sim => {
          const active = selectedPhoneDigits === sim.phoneDigits;
          const simCount = counts?.bySim[sim.phoneDigits];
          return (
            <button
              key={sim.phoneDigits}
              type="button"
              onClick={() => onSelectSim(sim.phoneDigits)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'border-red-500 bg-red-500/20 text-white'
                  : sim.isHighlighted
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
                    : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${STATUS_DOT[sim.status]}`} />
              <span>{sim.label}</span>
              {simCount ? (
                <span className="rounded bg-slate-950/60 px-1.5 py-0.5 text-[10px]">
                  {simCount.total}
                  {simCount.unread > 0 ? ` · ${simCount.unread}u` : ''}
                </span>
              ) : (
                <span className="text-[10px] opacity-75">{sim.status}</span>
              )}
            </button>
          );
        })}
      </div>
      {onSelectHeatTier && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectHeatTier('ALL')}
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
              selectedHeatTier === 'ALL'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800'
            }`}
          >
            All Heat ({counts?.total ?? 0})
          </button>
          {HEAT_TIERS.map(tier => {
            const style = LEAD_HEAT_STYLES[tier];
            const tierCount = counts?.byHeatTier[tier];
            const active = selectedHeatTier === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => onSelectHeatTier(tier)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  active ? 'ring-1 ring-white ' : 'opacity-80 hover:opacity-100 '
                }${style.badgeClass}`}
              >
                <span>{style.label}</span>
                {tierCount && (
                  <span className="text-[10px]">
                    {tierCount.total}
                    {tierCount.unread > 0 ? ` (${tierCount.unread})` : ''}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
