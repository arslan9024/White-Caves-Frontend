import React, { useEffect, useState, useCallback } from 'react';
import { Flame, Gauge, RefreshCw, Send, ShieldCheck, Smartphone, TrendingUp } from 'lucide-react';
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

type SpeedPreset = 'safe' | 'balanced' | 'fast';

const SPEED_PRESETS: Record<SpeedPreset, { label: string; delaySec: string; avgSec: number }> = {
  safe: { label: 'Safe', delaySec: '45-75s', avgSec: 60 },
  balanced: { label: 'Balanced', delaySec: '25-45s', avgSec: 35 },
  fast: { label: 'Fast (Max Safe)', delaySec: '15-25s', avgSec: 20 },
};

export const Part7ConversionCard: React.FC = () => {
  const [metrics, setMetrics] = useState<Part7Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingStyle, setRefreshingStyle] = useState(false);
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>('balanced');
  const [dispatching, setDispatching] = useState(false);
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);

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

  const handleDispatchBatch = async () => {
    setDispatching(true);
    setDispatchNotice(null);
    try {
      const res = (await apiClient.post('/api/campaigns/dh2/part7/analyze-and-dispatch', {
        dryRun: false,
        limit: 200,
        speedPreset,
      })) as { success?: boolean; data?: { dispatchedCount?: number; extractedCount?: number } };
      if (res?.success) {
        const count = res.data?.dispatchedCount ?? 0;
        const extracted = res.data?.extractedCount ?? 0;
        setDispatchNotice(
          `Queued/dispatched ${count} of ${extracted} extracted leads (${SPEED_PRESETS[speedPreset].label}).`
        );
        await loadMetrics();
      }
    } catch {
      setDispatchNotice('Dispatch request failed. Check server logs.');
    } finally {
      setDispatching(false);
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

      <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <Gauge className="w-3.5 h-3.5 text-red-500" /> Speed Meter:
          </span>
          {(Object.keys(SPEED_PRESETS) as SpeedPreset[]).map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => setSpeedPreset(preset)}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                speedPreset === preset
                  ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 font-medium'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {SPEED_PRESETS[preset].label} ({SPEED_PRESETS[preset].delaySec})
            </button>
          ))}
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3" /> Anti-Ban Protected · ~
            {Math.max(1, simHealth.connectedCount) *
              Math.round(3600 / SPEED_PRESETS[speedPreset].avgSec)}{' '}
            msgs/hr
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleDispatchBatch()}
          disabled={dispatching}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          {dispatching ? 'Dispatching...' : 'Dispatch Part 7 (Max 200)'}
        </button>
      </div>

      {dispatchNotice && (
        <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg">
          {dispatchNotice}
        </div>
      )}
    </div>
  );
};
