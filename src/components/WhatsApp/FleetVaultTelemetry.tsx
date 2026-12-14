// src/components/whatsapp/FleetVaultTelemetry.tsx (< 200 lines | AEG-042 & AEG-056)
import React from 'react';
import { ShieldCheck, ArchiveRestore, Camera, ArrowUpCircle } from 'lucide-react';
import {
  deriveSimHealthBadge,
  formatProbationRemaining,
} from '../../features/whatsapp/fleetTelemetry.fp';

export interface FleetVaultSimItem {
  readonly simId: string;
  readonly maskedPhone: string;
  readonly status: 'READY' | 'PROBATION' | 'UNDER_REVIEW' | 'NEEDS_REPAIR';
  readonly healthScore: number;
  readonly probationMode: 'PROBATION_2X_STRICT' | 'STANDARD';
  readonly probationEndsAtIso: string | null;
  readonly hasVaultBackup: boolean;
}

export interface FleetVaultTelemetryProps {
  readonly sims: readonly FleetVaultSimItem[];
  readonly onSnapshotNow: (simId: string) => void;
  readonly onRestoreVault: (simId: string) => void;
  readonly onPromoteFromReview: (simId: string) => void;
}

const TONE_CLASSES: Record<'emerald' | 'amber' | 'red' | 'slate', string> = {
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export const FleetVaultTelemetry: React.FC<FleetVaultTelemetryProps> = ({
  sims,
  onSnapshotNow,
  onRestoreVault,
  onPromoteFromReview,
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
    <div className="mb-3 flex items-center gap-2">
      <ShieldCheck className="h-4 w-4 text-red-500" />
      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
        3-Generation Vault &amp; Probation Telemetry
      </h4>
    </div>
    <div className="space-y-2">
      {sims.map(sim => {
        const badge = deriveSimHealthBadge(sim.status, sim.healthScore, sim.hasVaultBackup);
        return (
          <div
            key={sim.simId}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono font-medium text-slate-900 dark:text-white">
                {sim.maskedPhone}
              </span>
              <span
                title={badge.tooltip}
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${TONE_CLASSES[badge.tone]}`}
              >
                {badge.label}
              </span>
              {sim.probationMode === 'PROBATION_2X_STRICT' && (
                <span className="text-[11px] text-amber-600 dark:text-amber-400">
                  {formatProbationRemaining(sim.probationEndsAtIso)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSnapshotNow(sim.simId)}
                className="inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              >
                <Camera className="h-3 w-3" /> Snapshot Now
              </button>
              <button
                type="button"
                onClick={() => onRestoreVault(sim.simId)}
                disabled={!sim.hasVaultBackup}
                className="inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-800 hover:bg-slate-300 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArchiveRestore className="h-3 w-3" /> Restore Vault
              </button>
              {sim.status === 'UNDER_REVIEW' && (
                <button
                  type="button"
                  onClick={() => onPromoteFromReview(sim.simId)}
                  className="inline-flex items-center gap-1 rounded bg-red-500 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-600"
                >
                  <ArrowUpCircle className="h-3 w-3" /> Promote from Under Review
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
