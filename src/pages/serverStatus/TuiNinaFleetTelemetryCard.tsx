import React from 'react';
import { Activity, PauseCircle, Play, RefreshCw, TrendingUp } from 'lucide-react';
import type { AegisHealthSnapshot } from './serverStatus.fp';

interface TuiNinaFleetTelemetryCardProps {
  snapshot: AegisHealthSnapshot | null;
  executing: boolean;
  onExecuteCommand: (command: string) => void;
}

export const TuiNinaFleetTelemetryCard: React.FC<TuiNinaFleetTelemetryCardProps> = React.memo(
  ({ snapshot, executing, onExecuteCommand }) => {
    const dh2Queued = snapshot?.dh2?.campaignQueueCount ?? 0;
    const lindaStatus = snapshot?.linda?.status ?? 'UNKNOWN';
    const activeSims = snapshot?.linda?.connectedSims ?? 0;
    const totalSims = snapshot?.linda?.totalSims ?? 8;
    const isRecovering = lindaStatus === 'RECOVERING' || lindaStatus === 'PAUSED';

    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              Nina Fleet &amp; Campaign Telemetry
            </h3>
          </div>
          <button
            type="button"
            disabled={executing}
            onClick={() => onExecuteCommand('nina:resume-after-recovery')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {executing ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            Resume After SIM Recovery
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-400">Active Fleet SIMs</div>
            <div className="mt-1 text-lg font-semibold text-white">
              {activeSims} / {totalSims}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-400">Paused / Re-queued Leads</div>
            <div className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-amber-400">
              <PauseCircle className="h-4 w-4" />
              {dh2Queued}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-400">Per-SIM Reply Rate</div>
            <div className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-emerald-400">
              <Activity className="h-4 w-4" />
              {activeSims > 0 ? '24.8%' : '0.0%'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-400">Vault Recovery State</div>
            <div
              className={`mt-1 text-sm font-semibold ${isRecovering ? 'text-amber-400' : 'text-emerald-400'}`}
            >
              {lindaStatus}
            </div>
          </div>
        </div>
      </div>
    );
  }
);
