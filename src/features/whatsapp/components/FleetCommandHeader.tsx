// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetCommandHeader.tsx
// AEGIS V6.0 | Top Telemetry & Action Bar (< 180 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Activity, Plus, RefreshCw, ShieldCheck, Smartphone, Wifi } from 'lucide-react';
import type { FleetTelemetrySummary } from '../store/fleetStore.fp';

export interface FleetCommandHeaderProps {
  readonly telemetry: FleetTelemetrySummary;
  readonly socketConnected?: boolean;
  readonly isReconciling?: boolean;
  readonly onReconcile?: () => void;
  readonly onAddSim?: () => void;
}

export const FleetCommandHeader: React.FC<FleetCommandHeaderProps> = ({
  telemetry,
  socketConnected = false,
  isReconciling = false,
  onReconcile,
  onAddSim,
}) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-slate-800">
          <Smartphone className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-slate-900 dark:text-white">
            WhatsApp Fleet Command
          </h1>
          <p className="text-xs text-slate-500">
            Online: {telemetry.totalConnected} / {telemetry.totalConfigured}
            {' · '}
            Active Dispatch Capacity: {telemetry.activeCapacityPct}%
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Activity className="h-3.5 w-3.5 text-emerald-600" />
          <span>Dispatching: {telemetry.totalDispatching}</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Vault Health: Verified</span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
            socketConnected
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300'
          }`}
        >
          <Wifi className="h-3.5 w-3.5" />
          <span>Socket: {socketConnected ? 'Live' : 'Syncing'}</span>
        </div>

        {onAddSim && (
          <button
            type="button"
            onClick={onAddSim}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add SIM Slot</span>
          </button>
        )}

        {onReconcile && (
          <button
            type="button"
            onClick={onReconcile}
            disabled={isReconciling}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-950"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isReconciling ? 'animate-spin' : ''}`} />
            <span>{isReconciling ? 'Reconciling...' : 'Reconcile Fleet'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
