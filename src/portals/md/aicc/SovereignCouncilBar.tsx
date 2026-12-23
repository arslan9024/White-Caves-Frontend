import React from 'react';
import { Activity, Cpu } from 'lucide-react';
import type { CouncilNode } from './sanctumTelemetry.types';

interface SovereignCouncilBarProps {
  nodes: CouncilNode[];
  source: 'LIVE' | 'FALLBACK';
}

export const SovereignCouncilBar: React.FC<SovereignCouncilBarProps> = ({ nodes, source }) => {
  return (
    <section
      data-testid="sovereign-council-bar"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[#E31E24]" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            7 Executive Council Nodes
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {source} TELEMETRY
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {nodes.map(node => (
          <div
            key={node.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span className="truncate">{node.name}</span>
              <Activity className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {node.role}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              {node.health} · {node.latencyMs}ms
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
