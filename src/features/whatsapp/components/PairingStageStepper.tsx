// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/PairingStageStepper.tsx
// AEGIS V6.0 | 5-Stage Horizontal Progress Stepper (< 100 lines, AEG-042)
// ============================================================================

import React from 'react';
import type { FleetSimStatus } from '../types/fleet.types';

const HAPPY_PATH_STAGES: readonly { key: FleetSimStatus; label: string }[] = [
  { key: 'INITIALIZING', label: '1. Init' },
  { key: 'PAIRING', label: '2. Scan / Code' },
  { key: 'AUTHENTICATED', label: '3. Authenticated' },
  { key: 'SYNCING', label: '4. Vault Sync' },
  { key: 'READY', label: '5. Live Ready' },
];

const ALERT_STATUSES: ReadonlySet<FleetSimStatus> = new Set([
  'DISCONNECTED',
  'NEEDS_PAIRING',
  'UNDER_REVIEW',
  'COOLDOWN',
]);

interface PairingStageStepperProps {
  readonly currentStage: FleetSimStatus;
  readonly progressPct: number;
  readonly message: string;
}

export const PairingStageStepper: React.FC<PairingStageStepperProps> = ({
  currentStage,
  progressPct,
  message,
}) => {
  const activeIdx = HAPPY_PATH_STAGES.findIndex(s => s.key === currentStage);
  const isAlert = ALERT_STATUSES.has(currentStage);
  const clampedPct = Math.min(100, Math.max(0, progressPct));

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-center justify-between text-xs font-medium">
        <span
          className={
            isAlert
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-emerald-600 dark:text-emerald-400'
          }
        >
          Stage: {currentStage}
        </span>
        <span className="font-mono text-slate-500">{clampedPct}%</span>
      </div>

      <progress
        value={Math.max(5, clampedPct)}
        max={100}
        className={`h-2 w-full overflow-hidden rounded-full ${
          isAlert ? 'accent-amber-500' : 'accent-emerald-500'
        }`}
      />

      <div className="grid grid-cols-5 gap-1.5 pt-1">
        {HAPPY_PATH_STAGES.map((step, idx) => {
          const completed = activeIdx >= idx && !isAlert;
          const isCurrent = step.key === currentStage;
          return (
            <div
              key={step.key}
              className={`rounded border px-2 py-1.5 text-center text-[11px] font-medium transition-colors ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : completed
                    ? 'border-emerald-500/40 bg-emerald-500/5 text-slate-700 dark:text-slate-300'
                    : 'border-slate-200 bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-950'
              }`}
            >
              {step.label}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400">{message}</p>
    </div>
  );
};
