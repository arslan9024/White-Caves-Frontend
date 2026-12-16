/**
 * InlinePairingDrawer.tsx — Sequential 8-digit pairing drawer for PrimaryMasterAccountCard.
 * AEG-042 (<320 lines)
 */
import React from 'react';
import { KeyRound, X } from 'lucide-react';
import {
  computePairingCooldown,
  formatPairingCountdown,
  type PairingQueueSim,
} from './sequentialPairingQueue.fp';

interface Props {
  readonly pairingSim: PairingQueueSim;
  readonly queueIndex: number;
  readonly queueLength: number;
  readonly countdownSec: number;
  readonly lastCodeRequestMs: number | null;
  readonly nowMs: number;
  readonly onClose: () => void;
  readonly onRequestNextCode: () => void;
}

export const InlinePairingDrawer: React.FC<Props> = ({
  pairingSim,
  queueIndex,
  queueLength,
  countdownSec,
  lastCodeRequestMs,
  nowMs,
  onClose,
  onRequestNextCode,
}) => {
  const cooldown = computePairingCooldown(lastCodeRequestMs, nowMs);
  return (
    <div
      data-testid="inline-pairing-drawer"
      className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-300">
          <KeyRound className="h-4 w-4" />
          <span className="text-xs font-semibold">
            Pairing {Math.min(queueIndex + 1, queueLength)} of {queueLength} ({pairingSim.simId} —{' '}
            {pairingSim.status})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close pairing drawer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <p>
          8-Digit Pairing Code:{' '}
          <span className="font-mono text-sm font-bold tracking-widest text-amber-200">
            {pairingSim.pairingCode ?? 'AWAITING-CODE'}
          </span>
        </p>
        <div className="flex items-center gap-2">
          <span data-testid="pairing-countdown" className="font-mono text-[11px] text-amber-300">
            Expires {formatPairingCountdown(countdownSec)}
          </span>
          <button
            type="button"
            onClick={onRequestNextCode}
            disabled={cooldown.active}
            className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
          >
            {cooldown.active ? `Cooldown ${cooldown.remainingSec}s` : 'Refresh Code'}
          </button>
        </div>
      </div>
    </div>
  );
};
