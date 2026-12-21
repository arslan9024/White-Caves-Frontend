import React from 'react';
import { Activity, RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';
import type { FleetTelemetrySummary } from '../store/fleetStore.fp';

export interface FleetCommandHeaderProps {
  telemetry: FleetTelemetrySummary;
  isReconciling?: boolean;
  onReconcile?: () => void;
}

export const FleetCommandHeader: React.FC<FleetCommandHeaderProps> = ({
  telemetry,
  isReconciling = false,
  onReconcile,
}) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
          <Smartphone className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-slate-900">WhatsApp Fleet Command</h1>
          <p className="text-xs text-slate-500">
            Connected: {telemetry.totalConnected} / {telemetry.totalConfigured} Total
            {' · '}
            Dispatching: {telemetry.totalDispatching}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
          <Activity className="h-4 w-4 text-emerald-600" />
          <span>Capacity: {telemetry.activeCapacityPct}%</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          <span>SSOT Active</span>
        </div>

        {onReconcile && (
          <button
            type="button"
            onClick={onReconcile}
            disabled={isReconciling}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isReconciling ? 'animate-spin' : ''}`} />
            <span>{isReconciling ? 'Reconciling...' : 'Reconcile Fleet'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
