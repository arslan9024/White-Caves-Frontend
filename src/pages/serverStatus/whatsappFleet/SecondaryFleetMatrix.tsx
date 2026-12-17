// src/pages/serverStatus/whatsappFleet/SecondaryFleetMatrix.tsx
import React from 'react';
import { KeyRound, RefreshCw, Shield, Trash2 } from 'lucide-react';
import type { FleetSimSnapshotDTO } from './whatsappFleet.types';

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
        <tbody className="divide-y divide-slate-800/80">
          {sims.map(sim => {
            const pct =
              sim.dailyLimit > 0
                ? Math.min(100, Math.round((sim.sentToday / sim.dailyLimit) * 100))
                : 0;
            const isReady = sim.status === 'READY' || sim.status === 'CONNECTED';
            return (
              <tr key={sim.phoneE164} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="px-3 py-2.5">
                  <div className="font-semibold text-white">{sim.label}</div>
                  <div className="text-[11px] text-slate-400">{sim.displayPhone}</div>
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-semibold ${
                      isReady
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-100 dark:bg-slate-900 text-amber-700 dark:text-amber-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${isReady ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    />
                    {sim.status}
                  </span>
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
                      disabled={mutating}
                      onClick={() => onRecover(sim.simId)}
                      title="Recover SIM"
                      className="rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={mutating}
                      onClick={() => onPair(sim.simId, sim.phoneE164)}
                      title="Pair SIM"
                      className="rounded border border-amber-700/70 bg-amber-950/50 p-1.5 text-amber-300 hover:bg-amber-900/50 disabled:opacity-50"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={mutating}
                      onClick={() => onRemove(sim.simId)}
                      title="Retire SIM"
                      className="rounded border border-red-800/70 bg-red-950/50 p-1.5 text-red-300 hover:bg-red-900/50 disabled:opacity-50"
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
