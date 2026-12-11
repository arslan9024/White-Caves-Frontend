import React from 'react';
import type { SimFleetPill } from './inbox3ThreadMeta.fp';

interface Inbox3SimFilterBarProps {
  sims: SimFleetPill[];
  selectedSimId: string | 'ALL';
  onSelectSim: (simId: string | 'ALL') => void;
}

const STATUS_DOT: Record<SimFleetPill['status'], string> = {
  READY: 'bg-emerald-400',
  QR: 'bg-amber-400',
  OFFLINE: 'bg-slate-500',
};

export const Inbox3SimFilterBar: React.FC<Inbox3SimFilterBarProps> = ({
  sims,
  selectedSimId,
  onSelectSim,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-slate-900/80 px-3 py-2">
      <button
        type="button"
        onClick={() => onSelectSim('ALL')}
        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
          selectedSimId === 'ALL'
            ? 'bg-red-500 text-white'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        All Fleet ({sims.length})
      </button>
      {sims.map(sim => {
        const active = selectedSimId === sim.id;
        return (
          <button
            key={sim.id}
            type="button"
            onClick={() => onSelectSim(sim.id)}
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
            <span className="text-[10px] opacity-75">{sim.status}</span>
          </button>
        );
      })}
    </div>
  );
};
