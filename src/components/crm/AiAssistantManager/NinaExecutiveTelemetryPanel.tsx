import React, { useEffect, useState } from 'react';
import { Activity, BarChart3, Brain, RefreshCw, ShieldAlert } from 'lucide-react';

interface PlaybookPerformanceSummary {
  id: string;
  dealId: string;
  clusterName: string;
  dealType: string;
  outcome: string;
  winCount: number;
  lossCount: number;
  winRate: number;
}

interface WeightDriftSnapshot {
  scope: string;
  meanAbsoluteError: number;
  evaluatedCount: number;
  updatedAt: string;
}

interface NinaExecutiveTelemetry {
  generatedAt: string;
  coachingDirectives: Record<string, { reason?: string; recommendedAction?: string }>;
  playbooks: PlaybookPerformanceSummary[];
  weightSnapshots: WeightDriftSnapshot[];
  scrubbedTrainingCount: number;
}

export const NinaExecutiveTelemetryPanel: React.FC = () => {
  const [telemetry, setTelemetry] = useState<NinaExecutiveTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTelemetry = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/nina/executive-telemetry');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load Nina executive telemetry');
      }
      setTelemetry(data.telemetry);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTelemetry();
  }, []);

  const directives = telemetry ? Object.entries(telemetry.coachingDirectives) : [];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            AI Nina Executive Telemetry (AMGR-08-1-01)
          </h3>
        </div>
        <button
          type="button"
          onClick={() => void loadTelemetry()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg p-2.5">
          {error}
        </div>
      )}

      {telemetry && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Coaching Directives */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              Live Coaching Directives ({directives.length})
            </div>
            {directives.length === 0 ? (
              <p className="text-xs text-slate-500">No active campaign drop-off adjustments.</p>
            ) : (
              <ul className="space-y-1.5">
                {directives.slice(0, 4).map(([key, val]) => (
                  <li
                    key={key}
                    className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded p-2"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">{key}:</span>{' '}
                    {val?.recommendedAction || val?.reason || 'Active adjustment'}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* A/B Playbook Performance */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <BarChart3 className="w-4 h-4 text-red-500" />
              A/B Playbook Win/Loss ({telemetry.playbooks.length})
            </div>
            {telemetry.playbooks.length === 0 ? (
              <p className="text-xs text-slate-500">No playbook templates recorded yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {telemetry.playbooks.slice(0, 4).map(pb => (
                  <li
                    key={pb.id}
                    className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/60 rounded p-2"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {pb.clusterName} · {pb.dealType}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300 shrink-0 ml-2">
                      {pb.winRate}% ({pb.winCount}W/{pb.lossCount}L)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Knowledge Weight Drift */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Activity className="w-4 h-4 text-red-500" />
              Weight Drift & Training ({telemetry.scrubbedTrainingCount} scrubbed)
            </div>
            {telemetry.weightSnapshots.length === 0 ? (
              <p className="text-xs text-slate-500">No weight drift snapshots recorded yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {telemetry.weightSnapshots.slice(0, 4).map(snap => (
                  <li
                    key={snap.scope}
                    className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/60 rounded p-2"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {snap.scope}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      MAE {snap.meanAbsoluteError.toFixed(3)} ({snap.evaluatedCount} evals)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
