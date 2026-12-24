/**
 * FleetReconnectModal.tsx — Guided reconnect modal showing current SIM status,
 * disconnect reason, and step-by-step recovery actions to reach CONNECTED.
 * AEG-042 (<350 lines) | AEG-047 (Strict TypeScript)
 */

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, Smartphone, X } from 'lucide-react';
import type { FleetSim } from '../types/fleet.types';

export interface FleetReconnectModalProps {
  readonly sim: FleetSim | null;
  readonly onClose: () => void;
  readonly onReconnect: (
    simId: string
  ) => Promise<{ ok: boolean; status?: string; error?: string }>;
  readonly onOpenPairing: (simId: string) => void;
}

function resolveDisconnectReason(sim: FleetSim): string {
  if (sim.status === 'NEEDS_PAIRING') {
    return 'No valid saved session snapshot (.tar.gz) was found on disk, or WhatsApp Web requires fresh pairing.';
  }
  if (sim.status === 'DISCONNECTED') {
    return 'The WhatsApp Web socket is currently disconnected or stale.';
  }
  return `Current SIM state is ${sim.status}.`;
}

export const FleetReconnectModal: React.FC<FleetReconnectModalProps> = ({
  sim,
  onClose,
  onReconnect,
  onOpenPairing,
}) => {
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [resultOk, setResultOk] = useState<boolean | null>(null);

  if (!sim) return null;

  const reason = resolveDisconnectReason(sim);

  const handleReconnectClick = async () => {
    setIsReconnecting(true);
    setResultMsg(null);
    setResultOk(null);
    try {
      const res = await onReconnect(sim.simId);
      setResultOk(res.ok);
      setResultMsg(
        res.ok
          ? `Status updated to ${res.status ?? 'READY'}.`
          : (res.error ??
              'Reconnect did not reach READY. Use Pair Device below to scan QR / enter pairing code.')
      );
    } finally {
      setIsReconnecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Reconnect ${sim.label}`}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reconnect {sim.label}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {sim.maskedPhone} ({sim.simId})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reconnect modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/50">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Current Status
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
              <AlertTriangle className="h-3 w-3" />
              {sim.status}
            </span>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
            <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">Reason</div>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">{reason}</p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Next Steps to Reach CONNECTED
            </div>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-400">
              <li>
                Click <strong>Reconnect Now</strong> to restore the saved session snapshot.
              </li>
              <li>
                If it still needs pairing, click <strong>Open Pairing Modal</strong> to scan QR or
                enter a pairing code.
              </li>
              <li>
                Once <strong>READY</strong>, the snapshot is saved automatically for future server
                restarts.
              </li>
            </ol>
          </div>

          {resultMsg && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                resultOk
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
              }`}
            >
              {resultOk ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{resultMsg}</span>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPairing(sim.simId);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Smartphone className="h-3.5 w-3.5" />
            Open Pairing Modal
          </button>
          <button
            type="button"
            disabled={isReconnecting}
            onClick={() => void handleReconnectClick()}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isReconnecting ? 'animate-spin' : ''}`} />
            {isReconnecting ? 'Reconnecting…' : 'Reconnect Now'}
          </button>
        </div>
      </div>
    </div>
  );
};
