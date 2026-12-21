// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetUnifiedTable.tsx
// AEGIS V6.0 | Unified 5-Column Fleet Table (< 120 lines, AEG-042)
// ============================================================================

import React from 'react';
import type { FleetSim } from '../types/fleet.types';
import { FleetSimRow } from './FleetSimRow';

export interface FleetUnifiedTableProps {
  readonly sims: readonly FleetSim[];
  readonly onPair: (simId: string) => void;
  readonly onSyncVault: (simId: string) => void;
  readonly onDisconnect: (simId: string) => void;
  readonly onDelete: (simId: string) => void;
}

export const FleetUnifiedTable: React.FC<FleetUnifiedTableProps> = ({
  sims,
  onPair,
  onSyncVault,
  onDisconnect,
  onDelete,
}) => {
  return (
    <div
      className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950"
      data-testid="fleet-unified-table"
    >
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-semibold">SIM Identity & Role</th>
            <th className="px-4 py-3 font-semibold">Live Status & Heartbeat</th>
            <th className="px-4 py-3 font-semibold">Dispatch Ramp</th>
            <th className="px-4 py-3 font-semibold">Vault Integrity</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {sims.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                No SIMs match the current filter.
              </td>
            </tr>
          ) : (
            sims.map((sim, idx) => (
              <FleetSimRow
                key={sim.simId}
                sim={sim}
                isPinnedMaster={idx === 0 && sim.role === 'MASTER' && sim.status === 'READY'}
                onPair={onPair}
                onSyncVault={onSyncVault}
                onDisconnect={onDisconnect}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
