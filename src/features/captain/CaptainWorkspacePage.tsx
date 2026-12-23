import React, { useEffect, useState, useCallback } from 'react';
import { fetchCaptainDashboard } from './captain.api';
import type { CaptainDashboardResponse } from './captain.types';
import { CAPTAIN_LABELS } from './captain.constants';
import { CaptainHeaderKpis } from './CaptainHeaderKpis';
import { CaptainFiveKeyUnlockCard } from './CaptainFiveKeyUnlockCard';
import { CaptainTasksQueue } from './CaptainTasksQueue';
import { CaptainProfileCard } from './CaptainProfileCard';
import { HunterLeaderboardCard } from '../../components/hunter/HunterLeaderboardCard';
import { DubaiAreaSelect } from '../../components/common/DubaiAreaSelect';

export const CaptainWorkspacePage: React.FC = () => {
  const [data, setData] = useState<CaptainDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAreaId, setSelectedAreaId] = useState<string>('');

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await fetchCaptainDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : CAPTAIN_LABELS.loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <div className="p-6 text-sm text-slate-600">{CAPTAIN_LABELS.loading}</div>;
  }

  if (error || !data) {
    return <div className="p-6 text-sm text-red-600">{error ?? CAPTAIN_LABELS.loadError}</div>;
  }

  const { captain, progress, kpis, tasks } = data;
  const filteredTasks = selectedAreaId
    ? tasks.filter(t => (t as { dubaiAreaId?: string }).dubaiAreaId === selectedAreaId)
    : tasks;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Area Focus
        </span>
        <DubaiAreaSelect
          value={selectedAreaId}
          onChange={setSelectedAreaId}
          className="w-full sm:w-72"
        />
      </div>

      <CaptainHeaderKpis captain={captain} progress={progress} kpis={kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CaptainFiveKeyUnlockCard
          activeLeadId={filteredTasks[0]?.id}
          onWarmLeadConverted={() => void loadDashboard()}
        />
        <CaptainTasksQueue tasks={filteredTasks} />
      </div>

      <CaptainProfileCard captain={captain} onUpdated={setData} />

      <HunterLeaderboardCard
        currentHunter={{
          hunterId: captain.id,
          name: captain.name,
          rank:
            captain.role === 'SQUAD_CAPTAIN' ? 'ELITE_PARTNER_CAPTAIN' : 'CERTIFIED_AGENT_PROMOTED',
          totalXP: (kpis.annualUnlocks ?? 0) * 500 + kpis.annualWarmLeads * 100,
          monthlyGrossAED: progress.monthlyCommissionAed,
          annualGrossAED: progress.monthlyCommissionAed * 12,
          hunterNetAED: Math.round(progress.monthlyCommissionAed * progress.currentSplit),
          customMonthlyGoalAED: progress.monthlyTargetAed,
        }}
      />
    </div>
  );
};
