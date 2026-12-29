// src/pages/serverStatus/whatsappFleet/FleetRolesAdminTab.tsx (< 350 lines | AEG-042, AEG-043-P)
import React from 'react';
import { RefreshCw, Shield, Wifi, WifiOff } from 'lucide-react';
import { FLEET_ROLES_UI_LABELS } from './fleetRoles.constants';
import { resolveSimSlotIndex, summarizeFleetRoles } from './fleetRoles.fp';
import { FleetRolesPresetPanel } from './FleetRolesPresetPanel';
import { FleetSimRoleMatrixRow } from './FleetSimRoleMatrixRow';
import { useFleetRoles } from './useFleetRoles';

export const FleetRolesAdminTab: React.FC = () => {
  const {
    sims,
    presets,
    loading,
    mutating,
    connected,
    error,
    statusMessage,
    clearFeedback,
    refresh,
    updateSimRole,
    toggleFeature,
    applyPreset,
    createPreset,
    deletePreset,
  } = useFleetRoles();

  const summary = summarizeFleetRoles(sims);

  return (
    <div data-testid="fleet-roles-admin-tab" className="space-y-4">
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-red-500" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  {FLEET_ROLES_UI_LABELS.TITLE}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-xs ${
                    connected
                      ? 'border-emerald-800 bg-emerald-950 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  {connected
                    ? FLEET_ROLES_UI_LABELS.LIVE_SOCKET_LABEL
                    : FLEET_ROLES_UI_LABELS.POLLING_SOCKET_LABEL}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                {FLEET_ROLES_UI_LABELS.SUBTITLE}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-slate-100 dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-300">
              {summary.approved}/{summary.total} APPROVED · {summary.pending} PENDING ·{' '}
              {summary.underReview} UNDER REVIEW
            </span>
            <button
              type="button"
              data-testid="fleet-roles-refresh-btn"
              disabled={loading || mutating}
              onClick={() => void refresh()}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading || mutating ? 'animate-spin' : ''}`} />
              {FLEET_ROLES_UI_LABELS.REFRESH}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          data-testid="fleet-roles-error-banner"
          className="flex items-center justify-between gap-2 rounded border border-red-800 bg-red-950/60 px-3 py-2 font-mono text-xs text-red-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={clearFeedback}
            className="rounded px-2 py-0.5 text-[11px] text-red-200 hover:bg-red-900/60"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusMessage && !error && (
        <div
          role="status"
          data-testid="fleet-roles-status-banner"
          className="flex items-center justify-between gap-2 rounded border border-emerald-800 bg-emerald-950/50 px-3 py-2 font-mono text-xs text-emerald-200"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={clearFeedback}
            className="rounded px-2 py-0.5 text-[11px] text-emerald-200 hover:bg-emerald-900/60"
          >
            Dismiss
          </button>
        </div>
      )}

      <FleetRolesPresetPanel
        presets={presets}
        mutating={mutating}
        onCreatePreset={createPreset}
        onDeletePreset={deletePreset}
      />

      {loading && sims.length === 0 ? (
        <div
          data-testid="fleet-roles-loading-skeleton"
          className="space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4"
        >
          <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-24 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-900" />
          <div className="h-24 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-900" />
        </div>
      ) : sims.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-6 text-center font-mono text-xs text-slate-500 dark:text-slate-400">
          {FLEET_ROLES_UI_LABELS.NO_SIMS_MESSAGE}
        </div>
      ) : (
        <div className="space-y-3">
          {sims.map(sim => (
            <FleetSimRoleMatrixRow
              key={sim.phoneDigits}
              sim={sim}
              slotIndex={resolveSimSlotIndex(sims, sim.phoneDigits)}
              presets={presets}
              mutating={mutating}
              onUpdateRole={updateSimRole}
              onToggleFeature={toggleFeature}
              onApplyPreset={applyPreset}
            />
          ))}
        </div>
      )}
    </div>
  );
};
