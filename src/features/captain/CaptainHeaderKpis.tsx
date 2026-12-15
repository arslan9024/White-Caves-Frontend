import React from 'react';
import { Award, Flame, Target, Users } from 'lucide-react';
import type { CaptainDashboardResponse } from './captain.types';
import { formatSplitLabel } from './captain.logic';

interface CaptainHeaderKpisProps {
  captain: CaptainDashboardResponse['captain'];
  progress: CaptainDashboardResponse['progress'];
  kpis: CaptainDashboardResponse['kpis'];
}

export const CaptainHeaderKpis: React.FC<CaptainHeaderKpisProps> = ({
  captain,
  progress,
  kpis,
}) => (
  <>
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-red-500 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
            {captain.role}
          </span>
          <span className="text-xs text-slate-300">
            Split: {formatSplitLabel(progress.currentSplit)} (Target:{' '}
            {formatSplitLabel(progress.targetSplit)})
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{captain.name} — Captain Workspace</h1>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="rounded-lg bg-slate-800 px-4 py-2 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-slate-300">
            <Flame className="h-3.5 w-3.5 text-red-400" /> Monthly Warm
          </div>
          <div className="text-xl font-bold">{kpis.monthlyWarmLeads}</div>
        </div>
        <div className="rounded-lg bg-slate-800 px-4 py-2 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-slate-300">
            <Award className="h-3.5 w-3.5 text-red-400" /> Annual Warm
          </div>
          <div className="text-xl font-bold">{kpis.annualWarmLeads}</div>
        </div>
        <div className="rounded-lg bg-slate-800 px-4 py-2 text-center">
          <div className="text-xs text-slate-300">Monthly Unlocks</div>
          <div className="text-xl font-bold">{kpis.monthlyUnlocks ?? 0}</div>
        </div>
        <div className="rounded-lg bg-slate-800 px-4 py-2 text-center">
          <div className="text-xs text-slate-300">Annual Unlocks</div>
          <div className="text-xl font-bold">{kpis.annualUnlocks ?? 0}</div>
        </div>
      </div>
    </header>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Users className="h-4 w-4 text-red-500" />
          <span>
            Squad Progress: {progress.squadCount} / {progress.minSquadSize} Hunters
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {progress.squadProgressPct}% toward SQUAD_CAPTAIN ({progress.minSquadSize}-
          {progress.maxSquadSize} active Hunters)
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Target className="h-4 w-4 text-red-500" />
          <span>
            Monthly Target: {progress.monthlyCommissionAed.toLocaleString()} /{' '}
            {progress.monthlyTargetAed.toLocaleString()} AED
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {progress.commissionProgressPct}% toward 70/30 split unlock
        </p>
      </div>
    </div>
  </>
);
