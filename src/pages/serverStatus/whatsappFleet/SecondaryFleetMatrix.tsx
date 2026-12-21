// src/pages/serverStatus/whatsappFleet/SecondaryFleetMatrix.tsx
import React from 'react';
import { KeyRound, RefreshCw, Shield, Trash2 } from 'lucide-react';
import type { FleetSimSnapshotDTO } from './whatsappFleet.types';
import { FleetDispatchStatusBadge } from './FleetDispatchStatusBadge';
import { isSimUnderReviewLock } from './fleetDispatchBadge.fp';
import {
  computeCooldownRemainingSeconds,
  formatCooldownMmSs,
  isSimPairing,
  resolveSimPairButtonLabel,
  resolveSimRecoverButtonLabel,
} from './fleetLifecycle.fp';
import { resolveSafeMaskedPhone } from './fleetRoles.fp';

interface SecondaryFleetMatrixProps {
  sims: FleetSimSnapshotDTO[];
  mutating: boolean;
  onRecover: (simId: string) => void;
  onPair: (simId: string, phoneNumber?: string) => void;
  onRemove: (simId: string) => void;
  onOpenVault: (simId: string) => void;
}

export const SecondaryFleetMatrix: React.FC<SecondaryFleetMatrixProps> = ({
  sims,
  mutating,
  onRecover,
  onPair,
  onRemove,
  onOpenVault,
}) => {
  if (sims.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs text-slate-500 dark:text-slate-400">
        NO SECONDARY SIMS REGISTERED
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <table className="w-full text-left font-mono text-xs text-slate-700 dark:text-slate-200">
        <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-[11px] text-slate-500 dark:text-slate-400 uppercase">
          <tr>
            <th className="px-3 py-2">SIM / Phone</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Dispatch Ramp</th>
            <th className="px-3 py-2">Vault</th>
            <th className="px-3 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
          {sims.map(sim => {
            const pct =
              sim.dailyLimit > 0
                ? Math.min(100, Math.round((sim.sentToday / sim.dailyLimit) * 100))
                : 0;
            const maskedPhone = resolveSafeMaskedPhone(sim);
            const isUnderReview =
              sim.approvalStatus === 'UNDER_REVIEW' ||
              isSimUnderReviewLock(sim.status, maskedPhone) ||
              isSimUnderReviewLock(sim.status, sim.simId);
            const cooldownSeconds = computeCooldownRemainingSeconds(sim);
            const isPairingActive = isSimPairing(sim);
            return (
              <tr key={sim.simId} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <span>{sim.label}</span>
                    {sim.roleTier && (
                      <span className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-normal text-slate-700 dark:text-slate-300">
                        {sim.roleTier}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {sim.simId} · {maskedPhone}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <FleetDispatchStatusBadge
                      status={sim.status}
                      simIdOrPhone={maskedPhone || sim.simId}
                      onNeedsPairingClick={() => onPair(sim.simId, maskedPhone)}
                    />
                    {cooldownSeconds > 0 && (
                      <span className="rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                        {formatCooldownMmSs(cooldownSeconds)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span>
                      {sim.sentToday}/{sim.dailyLimit}
                    </span>
                    <span className="text-[10px] text-slate-400">({pct}%)</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenVault(sim.simId)}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Shield className="h-3 w-3 text-cyan-400" />
                    {sim.vault.generationCount}/3
                  </button>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={mutating || isUnderReview || isPairingActive}
                      onClick={() => onRecover(sim.simId)}
                      title={
                        isUnderReview ? 'UNDER_REVIEW (Locked)' : resolveSimRecoverButtonLabel(sim)
                      }
                      className="inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>{resolveSimRecoverButtonLabel(sim)}</span>
                    </button>
                    <button
                      type="button"
                      disabled={mutating || isUnderReview || isPairingActive}
                      onClick={() => onPair(sim.simId, maskedPhone)}
                      title={
                        isUnderReview ? 'UNDER_REVIEW (Locked)' : resolveSimPairButtonLabel(sim)
                      }
                      className="inline-flex items-center gap-1 rounded border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 px-2 py-1 text-[11px] text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 disabled:opacity-50"
                    >
                      <KeyRound className="h-3 w-3" />
                      <span>{resolveSimPairButtonLabel(sim)}</span>
                    </button>
                    <button
                      type="button"
                      disabled={mutating || isUnderReview}
                      onClick={() => onRemove(sim.simId)}
                      title={isUnderReview ? 'UNDER_REVIEW (Locked)' : 'Retire SIM'}
                      className="rounded border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/50 p-1.5 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
