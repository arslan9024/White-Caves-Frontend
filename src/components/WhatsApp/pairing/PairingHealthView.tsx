// ============================================================================
// FILE: src/components/whatsapp/pairing/PairingHealthView.tsx
// AEGIS V6.0 | View 3: Health (Live Heartbeat, Ping, Disconnect, Re-Pair) (< 350 lines)
// ============================================================================

import React from 'react';
import { Activity, CheckCircle2, PowerOff, KeyRound } from 'lucide-react';

export interface PairingHealthViewProps {
  readonly status: string;
  readonly maskedPhone: string;
  readonly heartbeatAgeMs: number | null;
  readonly pingStatus: string | null;
  readonly isBusy: boolean;
  readonly onSendTestPing: () => void;
  readonly onDisconnectSession: () => void;
  readonly onRepairDevice: () => void;
}

export const PairingHealthView: React.FC<PairingHealthViewProps> = ({
  status,
  maskedPhone,
  heartbeatAgeMs,
  pingStatus,
  isBusy,
  onSendTestPing,
  onDisconnectSession,
  onRepairDevice,
}) => {
  const ageLabel = heartbeatAgeMs !== null ? `${Math.floor(heartbeatAgeMs / 1000)}s ago` : 'Live';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Connected ({status})
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Device {maskedPhone} · Heartbeat {ageLabel}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Activity className="h-3 w-3" /> Healthy
          </span>
        </div>
        {pingStatus && (
          <p className="mt-2 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
            {pingStatus}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          type="button"
          disabled={isBusy}
          onClick={onSendTestPing}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Activity className="h-3.5 w-3.5" /> Send Test Ping
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onDisconnectSession}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <PowerOff className="h-3.5 w-3.5" /> Disconnect
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onRepairDevice}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
        >
          <KeyRound className="h-3.5 w-3.5" /> Re-Pair Device
        </button>
      </div>
    </div>
  );
};
