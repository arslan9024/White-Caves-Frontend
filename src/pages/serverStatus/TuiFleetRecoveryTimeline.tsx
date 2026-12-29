/**
 * TuiFleetRecoveryTimeline.tsx — Bounded (max 50 entries) live recovery event feed per SIM.
 * AEG-042 (<350 lines) | AEG-056 (zero inline styles)
 */

import React from 'react';
import { ShieldAlert, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  isSimUnderReview,
  type FleetSimHealthEntryDto,
  type WhatsAppSessionRecoveryEventDto,
} from './fleetTelemetry.fp';

interface TuiFleetRecoveryTimelineProps {
  sims: FleetSimHealthEntryDto[];
  recoveryEvents: Record<string, WhatsAppSessionRecoveryEventDto[]>;
  actionBusySim: string | null;
  feedbackMsg: string | null;
  onResetCooldown: (phoneDigits: string) => void;
  onVerifyVault: (phoneDigits: string) => void;
}

export const TuiFleetRecoveryTimeline: React.FC<TuiFleetRecoveryTimelineProps> = React.memo(
  ({ sims, recoveryEvents, actionBusySim, feedbackMsg, onResetCooldown, onVerifyVault }) => {
    if (sims.length === 0) return null;

    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300">
            LIVE FLEET TELEMETRY &amp; RECOVERY TIMELINE
          </span>
          {feedbackMsg && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              {feedbackMsg}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {sims.map(sim => {
            const underReview = sim.status === 'UNDER_REVIEW' || isSimUnderReview(sim.phoneDigits);
            const busy = actionBusySim === sim.phoneDigits;
            const events = recoveryEvents[sim.phoneDigits] ?? [];

            return (
              <div
                key={sim.phoneDigits}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold">{sim.maskedPhone}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      underReview
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        : sim.status === 'READY'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-red-500/15 text-red-600 dark:text-red-400'
                    }`}
                  >
                    {sim.status}
                  </span>
                </div>

                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <span>Vault Gens: {sim.vault.generationCount}/3</span>
                  <span>{sim.vault.checksumValid ? 'Checksum OK' : 'No Checksum'}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={underReview || busy}
                    onClick={() => onResetCooldown(sim.phoneDigits)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {underReview ? (
                      <ShieldAlert className="w-3 h-3" />
                    ) : (
                      <RotateCcw className="w-3 h-3" />
                    )}
                    <span>Reset Cooldown</span>
                  </button>
                  <button
                    type="button"
                    disabled={underReview || busy}
                    onClick={() => onVerifyVault(sim.phoneDigits)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verify Vault</span>
                  </button>
                </div>

                {events.length > 0 && (
                  <div className="max-h-24 overflow-y-auto space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                    {events.slice(0, 5).map(ev => (
                      <div
                        key={`${ev.phoneDigits}-${ev.pairingGeneration}`}
                        className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400"
                      >
                        <span className="px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {ev.tier}
                        </span>
                        <span>#{ev.pairingGeneration}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);
