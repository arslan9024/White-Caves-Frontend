// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/PairingModalTabs.tsx
// AEGIS V6.0 | Diagnostics & Guide Tabs for Pairing Modal (< 120 lines, AEG-042)
// ============================================================================

import React from 'react';
import type { FleetSim, FleetSimStatus } from '../types/fleet.types';

interface PairingDiagnosticsTabProps {
  readonly sim: FleetSim;
  readonly stage: FleetSimStatus;
  readonly progressPct: number;
  readonly socketConnected: boolean;
}

export const PairingDiagnosticsTab: React.FC<PairingDiagnosticsTabProps> = ({
  sim,
  stage,
  progressPct,
  socketConnected,
}) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    <div className="rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800">
      <div className="font-semibold text-slate-900 dark:text-white">SIM Identity</div>
      <dl className="mt-2 space-y-1.5 text-slate-600 dark:text-slate-400">
        <div className="flex justify-between">
          <dt>SIM ID</dt>
          <dd className="font-mono text-slate-900 dark:text-white">{sim.simId}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Role</dt>
          <dd className="font-semibold text-slate-900 dark:text-white">{sim.role}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Masked Phone</dt>
          <dd className="font-mono">{sim.maskedPhone}</dd>
        </div>
      </dl>
    </div>
    <div className="rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800">
      <div className="font-semibold text-slate-900 dark:text-white">Session Telemetry</div>
      <dl className="mt-2 space-y-1.5 text-slate-600 dark:text-slate-400">
        <div className="flex justify-between">
          <dt>Stage</dt>
          <dd className="font-mono text-slate-900 dark:text-white">{stage}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Progress</dt>
          <dd className="font-mono">{progressPct}%</dd>
        </div>
        <div className="flex justify-between">
          <dt>Socket</dt>
          <dd>{socketConnected ? 'Connected' : 'Reconnecting'}</dd>
        </div>
      </dl>
    </div>
  </div>
);

export const PairingGuideTab: React.FC<{ readonly maskedPhone: string }> = ({ maskedPhone }) => (
  <ol className="list-inside list-decimal space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
    <li>Open WhatsApp on the target phone ({maskedPhone}).</li>
    <li>
      Go to <strong>Settings</strong> (iOS) or <strong>Menu</strong> (Android) &gt;{' '}
      <strong>Linked Devices</strong>.
    </li>
    <li>
      Tap <strong>Link a Device</strong>.
    </li>
    <li>
      Choose <strong>Link with phone number instead</strong> to enter the 8-digit code, or scan the
      QR code.
    </li>
    <li>
      Keep the modal open until Stage 5 (<strong>Live Ready</strong>) completes Vault Sync.
    </li>
  </ol>
);
