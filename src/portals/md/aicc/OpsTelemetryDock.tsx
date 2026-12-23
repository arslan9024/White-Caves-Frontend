import React from 'react';
import { Gauge, Radio, ShieldAlert } from 'lucide-react';
import { computeTokenSpendPct } from './sanctumSelectors.fp';
import type { OpsTelemetryData } from './sanctumTelemetry.types';

interface OpsTelemetryDockProps {
  ops: OpsTelemetryData;
}

export const OpsTelemetryDock: React.FC<OpsTelemetryDockProps> = ({ ops }) => {
  const spendPct = computeTokenSpendPct(ops);

  return (
    <section data-testid="ops-telemetry-dock" className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white mb-2">
          <span>Token Governor Spend</span>
          <Gauge className="h-4 w-4 text-[#E31E24]" />
        </div>
        <div className="text-lg font-bold text-slate-900 dark:text-white">
          ${ops.tokenSpendUsd.toFixed(2)} / ${ops.tokenBudgetUsd.toFixed(2)}
        </div>
        <progress
          value={spendPct}
          max={100}
          aria-label="Token Governor Spend"
          className="mt-2 h-2 w-full rounded-full overflow-hidden accent-[#E31E24]"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white mb-2">
          <span>Linda SIM Queue Health</span>
          <Radio className="h-4 w-4 text-emerald-500" />
        </div>
        <div className="text-lg font-bold text-slate-900 dark:text-white">{ops.lindaSimHealth}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Queue Depth: {ops.lindaSimQueueDepth} messages
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white mb-2">
          <span>Watchdog Status</span>
          <ShieldAlert className="h-4 w-4 text-emerald-500" />
        </div>
        <div className="text-lg font-bold text-slate-900 dark:text-white">{ops.watchdogStatus}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
          Last sweep: {ops.watchdogLastSweepIso}
        </div>
      </div>
    </section>
  );
};
