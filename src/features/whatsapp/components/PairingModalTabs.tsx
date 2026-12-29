// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/PairingModalTabs.tsx
// AEGIS V6.0 | Diagnostics, Live Logs & Interactive Guide Tabs (< 350 lines, AEG-042)
// ============================================================================

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  RefreshCw,
  RotateCcw,
  Terminal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { FleetSim, FleetSimStatus } from '../types/fleet.types';

export interface PairingLogEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly stage: FleetSimStatus;
  readonly message: string;
  readonly isError?: boolean;
}

interface PairingDiagnosticsTabProps {
  readonly sim: FleetSim;
  readonly stage: FleetSimStatus;
  readonly progressPct: number;
  readonly socketConnected: boolean;
  readonly logs: readonly PairingLogEntry[];
}

export const PairingDiagnosticsTab: React.FC<PairingDiagnosticsTabProps> = ({
  sim,
  stage,
  progressPct,
  socketConnected,
  logs,
}) => (
  <div className="space-y-4">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/40">
        <div className="font-semibold text-slate-900 dark:text-white">SIM Identity</div>
        <dl className="mt-2.5 space-y-1.5 text-slate-600 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <dt>Phone Key</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white">
              {sim.phoneDigits}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Role</dt>
            <dd className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-slate-800">
              {sim.role}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Masked Phone</dt>
            <dd className="font-mono text-slate-900 dark:text-white">{sim.maskedPhone}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/40">
        <div className="font-semibold text-slate-900 dark:text-white">Connection Health</div>
        <dl className="mt-2.5 space-y-1.5 text-slate-600 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <dt>Current Stage</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white">{stage}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Progress</dt>
            <dd className="font-mono text-slate-900 dark:text-white">{progressPct}%</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Socket.IO</dt>
            <dd className="inline-flex items-center gap-1 font-medium">
              {socketConnected ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Wifi className="h-3 w-3" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <WifiOff className="h-3 w-3" />
                  Reconnecting
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>

    <div className="rounded-lg border border-slate-200 bg-slate-950 p-3.5 text-xs text-slate-200 dark:border-slate-800">
      <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          Real-Time Stage Event Timeline
        </span>
        <span className="font-mono text-[10px] text-slate-400">{logs.length} events</span>
      </div>
      <div className="max-h-48 space-y-1.5 overflow-y-auto font-mono text-[11px]">
        {logs.length === 0 ? (
          <p className="py-3 text-center text-slate-500">Awaiting Socket.IO stage events...</p>
        ) : (
          logs.map(entry => (
            <div
              key={entry.id}
              className="flex items-start gap-2 rounded bg-slate-900/70 px-2.5 py-1.5"
            >
              <span className="shrink-0 text-slate-500">{entry.timestamp}</span>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  entry.isError
                    ? 'bg-red-950 text-red-300'
                    : entry.stage === 'READY'
                      ? 'bg-emerald-950 text-emerald-300'
                      : 'bg-slate-800 text-sky-300'
                }`}
              >
                {entry.stage}
              </span>
              <span className={entry.isError ? 'text-red-300' : 'text-slate-300'}>
                {entry.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
);

interface PairingGuideTabProps {
  readonly maskedPhone: string;
  readonly stage: FleetSimStatus;
  readonly errorText: string | null;
  readonly isResetting: boolean;
  readonly onResetAndRetry: () => void;
}

const GUIDE_STEPS = [
  {
    id: 'open',
    title: 'Open WhatsApp on target device',
    detail: 'Ensure active mobile data or Wi-Fi on the target handset.',
  },
  {
    id: 'menu',
    title: 'Navigate to Linked Devices',
    detail: 'iOS: Settings > Linked Devices · Android: Menu (⋮) > Linked Devices.',
  },
  {
    id: 'link',
    title: 'Tap "Link a Device"',
    detail: 'Authenticate with FaceID, TouchID, or device PIN if prompted.',
  },
  {
    id: 'method',
    title: 'Enter 8-Digit Code or Scan QR',
    detail: 'Tap "Link with phone number instead" for the 8-digit code, or scan the QR.',
  },
  {
    id: 'wait',
    title: 'Keep modal open until Stage 5 (READY)',
    detail: 'Wait for 3-shard Vault Sync to complete before closing.',
  },
] as const;

export const PairingGuideTab: React.FC<PairingGuideTabProps> = ({
  maskedPhone,
  stage,
  errorText,
  isResetting,
  onResetAndRetry,
}) => {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const isRateLimitedOrStuck =
    stage === 'DISCONNECTED' || Boolean(errorText && errorText.includes('429'));

  const toggleStep = (id: string) => {
    setCheckedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
            Interactive Pairing Checklist ({maskedPhone})
          </h4>
          <span className="font-mono text-[11px] text-slate-500">
            {Object.values(checkedIds).filter(Boolean).length}/{GUIDE_STEPS.length} completed
          </span>
        </div>
        <div className="space-y-2">
          {GUIDE_STEPS.map(step => {
            const checked = Boolean(checkedIds[step.id]);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleStep(step.id)}
                className={`flex w-full items-start gap-2.5 rounded-md border p-2.5 text-left text-xs transition ${
                  checked
                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <div>
                  <div className="font-medium">{step.title}</div>
                  <div className="text-[11px] opacity-80">{step.detail}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`flex flex-col gap-3 rounded-lg border p-4 text-xs sm:flex-row sm:items-center sm:justify-between ${
          isRateLimitedOrStuck
            ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
            : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <div className="font-semibold">Rate-Limited (429) or Stuck in DISCONNECTED?</div>
            <p className="mt-0.5 text-[11px] opacity-85">
              Clear the active session lock and request a fresh pairing handshake.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={isResetting}
          onClick={onResetAndRetry}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-950"
        >
          {isResetting ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RotateCcw className="h-3.5 w-3.5" />
          )}
          {isResetting ? 'Resetting...' : 'Reset Session & Retry'}
        </button>
      </div>
    </div>
  );
};
