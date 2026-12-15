import React, { useEffect, useState, useCallback } from 'react';
import { Award, Users, Target, ClipboardList, Flame } from 'lucide-react';
import { fetchCaptainDashboard } from './captain.api';
import type { CaptainDashboardResponse } from './captain.types';
import { CaptainFiveKeyUnlockCard } from './CaptainFiveKeyUnlockCard';
import { CaptainProfileCard } from './CaptainProfileCard';

export const CaptainWorkspacePage: React.FC = () => {
  const [data, setData] = useState<CaptainDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await fetchCaptainDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Captain Workspace');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <div className="p-6 text-sm text-slate-600">Loading Captain Workspace...</div>;
  }

  if (error || !data) {
    return (
      <div className="p-6 text-sm text-red-600">{error ?? 'Unable to load Captain Workspace.'}</div>
    );
  }

  const { captain, progress, kpis, tasks } = data;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-900 p-6 text-white">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-red-500 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
              {captain.role}
            </span>
            <span className="text-xs text-slate-300">
              Split: {Math.round(progress.currentSplit * 100)}/
              {Math.round((1 - progress.currentSplit) * 100)} (Target:{' '}
              {Math.round(progress.targetSplit * 100)}/
              {Math.round((1 - progress.targetSplit) * 100)})
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold">{captain.name} — Captain Workspace</h1>
        </div>

        <div className="flex gap-4">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CaptainFiveKeyUnlockCard
          activeLeadId={tasks[0]?.id}
          onWarmLeadConverted={() => void loadDashboard()}
        />

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold text-slate-900">Assigned DAMAC Hills 2 Tasks</h2>
          </div>
          {tasks.length === 0 ? (
            <p className="text-sm text-slate-500">No pending DH2 verification tasks.</p>
          ) : (
            <ul className="space-y-2">
              {tasks.map(task => (
                <li
                  key={task.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900">{task.name}</div>
                    <div className="text-xs text-slate-500">
                      {task.community ?? 'DAMAC_HILLS_2'} • {task.dealType}
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                    {task.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <CaptainProfileCard captain={captain} onUpdated={setData} />
    </div>
  );
};
