// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetCommandHeader.tsx
// AEGIS V6.0 | Top Telemetry & Action Bar (< 180 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Activity, Plus, RefreshCw, Search, ShieldCheck, Smartphone, Wifi } from 'lucide-react';
import type { FleetTelemetrySummary } from '../store/fleetStore.fp';
import type { FleetFilterTab, FleetRoleFilter } from '../types/fleet.types';

const STATUS_OPTIONS: readonly { id: FleetFilterTab; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'READY', label: 'Online' },
  { id: 'NEEDS_PAIRING', label: 'Needs Pairing' },
  { id: 'UNDER_REVIEW', label: 'Under Review' },
  { id: 'COOLDOWN', label: 'Cooldown' },
  { id: 'DISCONNECTED', label: 'Disconnected' },
];

const ROLE_OPTIONS: readonly { id: string; label: string }[] = [
  { id: 'ALL', label: 'All Roles' },
  { id: 'MASTER', label: 'Master' },
  { id: 'HUNTER', label: 'Hunter' },
  { id: 'EMPLOYEE', label: 'Employee' },
];

export interface FleetCommandHeaderProps {
  readonly telemetry: FleetTelemetrySummary;
  readonly socketConnected?: boolean;
  readonly isReconciling?: boolean;
  readonly onReconcile?: () => void;
  readonly onReconnectAll?: () => void;
  readonly isReconnectingAll?: boolean;
  readonly onAddSim?: () => void;
  readonly statusFilter?: FleetFilterTab;
  readonly roleFilter?: FleetRoleFilter;
  readonly counts?: Record<FleetFilterTab, number>;
  readonly searchQuery?: string;
  readonly onFilterChange?: (tab: FleetFilterTab) => void;
  readonly onRoleFilterChange?: (role: FleetRoleFilter) => void;
  readonly onSearchChange?: (query: string) => void;
}

export const FleetCommandHeader: React.FC<FleetCommandHeaderProps> = ({
  telemetry,
  socketConnected = false,
  isReconciling = false,
  onReconcile,
  onReconnectAll,
  isReconnectingAll = false,
  onAddSim,
  statusFilter,
  roleFilter = 'ALL',
  counts,
  searchQuery = '',
  onFilterChange,
  onRoleFilterChange,
  onSearchChange,
}) => {
  const showFilters = Boolean(onSearchChange || onFilterChange || onRoleFilterChange);

  return (
    <header className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

          <div
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              telemetry.totalConnected > 0
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Vault: {telemetry.totalConnected > 0 ? 'Active' : 'Awaiting Pair'}</span>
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
              <span>Add SIM</span>
            </button>
          )}

          {onReconnectAll && (
            <button
              type="button"
              onClick={onReconnectAll}
              disabled={isReconnectingAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isReconnectingAll ? 'animate-spin' : ''}`} />
              <span>{isReconnectingAll ? 'Reconnecting...' : 'Reconnect All'}</span>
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
              <span>{isReconciling ? 'Syncing...' : 'Health Sync'}</span>
            </button>
          )}
        </div>
      </div>

      {showFilters && (
        <div
          data-testid="fleet-control-toolbar"
          className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800/80"
        >
          {onSearchChange && (
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                placeholder="Search SIMs..."
                aria-label="Search SIMs"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {onRoleFilterChange && (
              <select
                aria-label="Fleet role filters"
                value={roleFilter}
                onChange={e => onRoleFilterChange(e.target.value as FleetRoleFilter)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-red-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {ROLE_OPTIONS.map(o => (
                  <option key={o.id} value={o.id}>
                    Role: {o.label}
                  </option>
                ))}
              </select>
            )}

            {onFilterChange && statusFilter && (
              <select
                aria-label="Fleet status filters"
                value={statusFilter}
                onChange={e => onFilterChange(e.target.value as FleetFilterTab)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-red-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {STATUS_OPTIONS.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.label} ({counts?.[o.id] ?? 0})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
