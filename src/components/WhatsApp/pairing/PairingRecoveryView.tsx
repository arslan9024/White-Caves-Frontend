// ============================================================================
// FILE: src/components/whatsapp/pairing/PairingRecoveryView.tsx
// AEGIS V6.0 | View 2: Recovery (Resume Session or Force Unlink & Re-Pair) (< 350 lines)
// ============================================================================

import React from 'react';
import { RotateCcw, KeyRound, AlertTriangle, Clock } from 'lucide-react';

export interface PairingRecoveryViewProps {
  readonly status: string;
  readonly heartbeatAgeMs: number | null;
  readonly error: string | null;
  readonly isBusy: boolean;
  readonly onResumeSession: () => void;
  readonly onForceRepair: () => void;
}

const formatHeartbeatAge = (ageMs: number | null): string => {
  if (ageMs === null) return 'Not recorded';
  const sec = Math.floor(ageMs / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  return `${min}m ${sec % 60}s ago`;
};

export const PairingRecoveryView: React.FC<PairingRecoveryViewProps> = ({
  status,
  heartbeatAgeMs,
  error,
  isBusy,
  onResumeSession,
  onForceRepair,
}) => {
  const isUnrecoverable =
    Boolean(error?.includes('ERR_SESSION_UNRECOVERABLE')) ||
    Boolean(error?.toLowerCase().includes('needs fresh pairing'));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Session Recovery Required ({status})
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {error
                ? error
                : 'This SIM has an existing LocalAuth session that is currently disconnected or has a stale heartbeat.'}
            </p>
            <div className="flex items-center gap-1.5 pt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              Last heartbeat: {formatHeartbeatAge(heartbeatAgeMs)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          disabled={isBusy || isUnrecoverable}
          onClick={onResumeSession}
          className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <RotateCcw className="h-4 w-4" />
          {isBusy ? 'Recovering...' : 'Resume / Recover Session'}
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onForceRepair}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <KeyRound className="h-4 w-4" />
          Force Unlink & Generate New Code
        </button>
      </div>
    </div>
  );
};
