import React from 'react';
import { Pause, Play, AlertTriangle, Clock } from 'lucide-react';

export interface FleetSimControlActionsProps {
  readonly phoneDigits: string;
  readonly isPaused: boolean;
  readonly consecutiveProbeFailures: number;
  readonly lastSnapshotAtMs: number | null;
  readonly onPauseSession: (phoneDigits: string) => void;
  readonly onResumeSession: (phoneDigits: string) => void;
}

export const FleetSimControlActions: React.FC<FleetSimControlActionsProps> = ({
  phoneDigits,
  isPaused,
  consecutiveProbeFailures,
  lastSnapshotAtMs,
  onPauseSession,
  onResumeSession,
}) => {
  const snapshotLabel = lastSnapshotAtMs
    ? new Date(lastSnapshotAtMs).toLocaleTimeString()
    : 'No snapshot';

  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
        Failures: {consecutiveProbeFailures}
      </span>

      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
        <Clock className="h-3.5 w-3.5 text-slate-500" />
        {snapshotLabel}
      </span>

      {isPaused ? (
        <button
          type="button"
          onClick={() => onResumeSession(phoneDigits)}
          className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
        >
          <Play className="h-3.5 w-3.5" />
          Resume
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onPauseSession(phoneDigits)}
          className="inline-flex items-center gap-1 rounded bg-slate-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
        >
          <Pause className="h-3.5 w-3.5" />
          Pause
        </button>
      )}
    </div>
  );
};
