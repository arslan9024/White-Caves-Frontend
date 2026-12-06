import React, { useEffect, useState, useCallback } from 'react';
import { Flame, RefreshCw, Smartphone, TrendingUp } from 'lucide-react';
import { apiClient } from '../../../utils/apiClient';

interface Part7Metrics {
  campaignId: string;
  status: string;
  funnel: { cold: number; warm: number; hot: number };
  dispatch: {
    sent: number;
    delivered: number;
    replied: number;
    failed: number;
    queued: number;
    replyRate: number;
  };
  hunterSimHealth: {
    connectedCount: number;
    totalCount: number;
    sims: Array<{ phoneNumber: string; isConnected: boolean; label: string }>;
  };
  ninaStyleUpdatedAt?: string;
}

export const Part7ConversionCard: React.FC = () => {
  const [metrics, setMetrics] = useState<Part7Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingStyle, setRefreshingStyle] = useState(false);

  const loadMetrics = useCallback(async () => {
    try {
      const json = (await apiClient.get('/api/campaigns/dh2/part7/metrics')) as {
        success?: boolean;
        data?: Part7Metrics;
      };
      if (json?.success && json.data) {
        setMetrics(json.data);
      }
    } catch {
      // non-fatal
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMetrics();
  }, [loadMetrics]);

  const handleRefreshNinaStyle = async () => {
    setRefreshingStyle(true);
    try {
      await apiClient.post('/api/campaigns/dh2/part7/nina-style/refresh', {});
      await loadMetrics();
    } finally {
      setRefreshingStyle(false);
    }
  };

  if (loading && !metrics) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-xs text-slate-500">
        Loading DH2 Part 7 conversion metrics...
      </div>
    );
  }

  const funnel = metrics?.funnel ?? { cold: 0, warm: 0, hot: 0 };
  const dispatch = metrics?.dispatch ?? {
    sent: 0,
    delivered: 0,
    replied: 0,
    failed: 0,
    queued: 0,
    replyRate: 0,
  };
  const simHealth = metrics?.hunterSimHealth ?? { connectedCount: 0, totalCount: 0, sims: [] };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-red-500" />
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            DH2 Part 7 Conversion &amp; Hunter SIM Health
          </h4>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {metrics?.status ?? 'IDLE'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleRefreshNinaStyle()}
          disabled={refreshingStyle}
          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshingStyle ? 'animate-spin' : ''}`} />
          {refreshingStyle ? 'Refreshing Nina Style...' : 'Refresh Nina Style'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5">
          <div className="text-[11px] text-slate-500">Cold → Warm → Hot</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
            {funnel.cold} → {funnel.warm} → <span className="text-red-500">{funnel.hot}</span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5">
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Reply Rate
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
            {dispatch.replyRate}%{' '}
            <span className="text-[11px] font-normal text-slate-500">
              ({dispatch.replied}/{dispatch.sent})
            </span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5">
          <div className="text-[11px] text-slate-500">Queued / Failed</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
            {dispatch.queued} /{' '}
            <span className={dispatch.failed > 0 ? 'text-red-500' : ''}>{dispatch.failed}</span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5">
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Smartphone className="w-3 h-3" /> Hunter SIM Health
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
            {simHealth.connectedCount}/{simHealth.totalCount} Connected
          </div>
        </div>
      </div>

      {simHealth.sims.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {simHealth.sims.map(sim => (
            <span
              key={sim.phoneNumber}
              className={`text-[11px] px-2 py-0.5 rounded-full border ${
                sim.isConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {sim.label} ({sim.isConnected ? 'Online' : 'Offline'})
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
