import React, { useEffect, useState, useCallback } from 'react';
import { fetchCaptainDashboard } from './captain.api';
import type { CaptainDashboardResponse } from './captain.types';
import { CAPTAIN_LABELS } from './captain.constants';
import { CaptainHeaderKpis } from './CaptainHeaderKpis';
import { CaptainFiveKeyUnlockCard } from './CaptainFiveKeyUnlockCard';
import { CaptainTasksQueue } from './CaptainTasksQueue';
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

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <CaptainHeaderKpis captain={captain} progress={progress} kpis={kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CaptainFiveKeyUnlockCard
          activeLeadId={tasks[0]?.id}
          onWarmLeadConverted={() => void loadDashboard()}
        />
        <CaptainTasksQueue tasks={tasks} />
      </div>

      <CaptainProfileCard captain={captain} onUpdated={setData} />
    </div>
  );
};
