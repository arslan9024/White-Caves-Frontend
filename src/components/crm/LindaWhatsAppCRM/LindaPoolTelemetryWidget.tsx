// FILE: src/components/crm/LindaWhatsAppCRM/LindaPoolTelemetryWidget.tsx
/**
 * Linda Pool Telemetry Widget
 * Fetches /api/linda/pool/telemetry and renders live WhatsApp pool metrics.
 * Auto-refreshes every 20 seconds.
 */
import React, { memo, useState, useEffect, useCallback } from 'react';

interface SimHealthRecordView {
  digits: string;
  healthScore: number;
  sentToday: number;
  noLidErrorsToday: number;
  status?: string;
}

interface FleetHealthSummaryView {
  totalTracked: number;
  healthyCount: number;
  degradedCount: number;
  dailyCappedCount: number;
  averageHealthScore: number;
  records: SimHealthRecordView[];
}

interface PoolTelemetry {
  activeAccounts?: number;
  totalCapacity?: number;
  sentToday?: number;
  queueDepth?: number;
  successRate?: string;
  fleetHealth?: FleetHealthSummaryView;
}

export const LindaPoolTelemetryWidget = memo(() => {
  const [data, setData] = useState<PoolTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchTelemetry = useCallback(async () => {
    try {
      const res = await fetch('/api/linda/pool/telemetry');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      setData(json?.data ?? json ?? {});
      setLastUpdated(new Date().toLocaleTimeString());
    } catch {
      setData({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTelemetry();
    const id = setInterval(fetchTelemetry, 20_000);
    return () => clearInterval(id);
  }, [fetchTelemetry]);

  const avgScore = data?.fleetHealth?.averageHealthScore ?? 100;
  const avgScoreClass =
    avgScore >= 80 ? 'text-emerald-400' : avgScore >= 50 ? 'text-amber-400' : 'text-red-500';

  const metrics: { label: string; value: string; colorClass: string }[] = [
    {
      label: 'Active Accounts',
      value: String(data?.activeAccounts ?? 5),
      colorClass: 'text-emerald-400',
    },
    {
      label: 'Total Capacity',
      value: String(data?.totalCapacity ?? '5×45'),
      colorClass: 'text-sky-400',
    },
    { label: 'Sent Today', value: String(data?.sentToday ?? '—'), colorClass: 'text-amber-400' },
    { label: 'Queue Depth', value: String(data?.queueDepth ?? 0), colorClass: 'text-fuchsia-400' },
    { label: 'Success Rate', value: data?.successRate ?? '—', colorClass: 'text-green-400' },
    ...(data?.fleetHealth
      ? [
          {
            label: 'Fleet Health',
            value: `${Math.round(avgScore)}/100`,
            colorClass: avgScoreClass,
          },
          {
            label: 'Daily Capped',
            value: String(data.fleetHealth.dailyCappedCount),
            colorClass: data.fleetHealth.dailyCappedCount > 0 ? 'text-red-500' : 'text-slate-400',
          },
        ]
      : []),
  ];

  return (
    <div className="rounded-xl border border-emerald-500/20 bg-black/30 px-4 py-3.5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[13px] font-bold text-emerald-400">📡 Pool Telemetry</span>
        {loading && <span className="text-[10px] text-white/40">Loading…</span>}
        {lastUpdated && !loading && (
          <span className="text-[10px] text-white/40">↻ {lastUpdated}</span>
        )}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2.5">
        {metrics.map(m => (
          <div key={m.label} className="rounded-lg bg-white/[0.04] px-2.5 py-2 text-center">
            <div className={`text-base font-bold ${m.colorClass}`}>{m.value}</div>
            <div className="mt-0.5 text-[10px] text-white/50">{m.label}</div>
          </div>
        ))}
      </div>

      {data?.fleetHealth && data.fleetHealth.records.length > 0 && (
        <div className="mt-3 flex flex-col gap-1.5">
          <div className="text-[11px] font-semibold text-white/65">
            Per-SIM Fleet Health ({data.fleetHealth.healthyCount}/{data.fleetHealth.totalTracked}{' '}
            healthy)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.fleetHealth.records.map(sim => {
              const scoreColor =
                sim.healthScore >= 80
                  ? 'text-emerald-400 border-emerald-400/30'
                  : sim.healthScore >= 50
                    ? 'text-amber-400 border-amber-400/30'
                    : 'text-red-500 border-red-500/30';
              return (
                <div
                  key={sim.digits}
                  className={`flex items-center gap-2 rounded-md border bg-slate-900/70 px-2 py-1 text-[11px] ${scoreColor}`}
                >
                  <span className="font-semibold text-slate-200">+{sim.digits}</span>
                  <span className="font-bold">{sim.healthScore}</span>
                  <span className="text-white/55">Sent: {sim.sentToday}</span>
                  {sim.noLidErrorsToday > 0 && (
                    <span className="font-semibold text-amber-500">
                      No LID: {sim.noLidErrorsToday}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});

LindaPoolTelemetryWidget.displayName = 'LindaPoolTelemetryWidget';
