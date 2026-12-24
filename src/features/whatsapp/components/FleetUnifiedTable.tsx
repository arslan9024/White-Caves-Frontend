// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetUnifiedTable.tsx
// AEGIS V6.0 | Unified 5-Column Fleet Table (< 120 lines, AEG-042)
// ============================================================================

import React from 'react';
import type { FleetSim } from '../types/fleet.types';
import { FleetSimRow } from './FleetSimRow';
import { AEGIS_TABLE } from '../../../styles/aegisTokens.styles';

export interface FleetUnifiedTableProps {
  readonly sims: readonly FleetSim[];
  readonly onPair: (simId: string) => void;
  readonly onEdit: (sim: FleetSim) => void;
  readonly onSyncVault: (simId: string) => void;
  readonly onDisconnect: (simId: string) => void;
  readonly onDelete: (simId: string) => void;
}

export const FleetUnifiedTable: React.FC<FleetUnifiedTableProps> = ({
  sims,
  onPair,
  onEdit,
  onSyncVault,
  onDisconnect,
  onDelete,
}) => {
  return (
    <div className={AEGIS_TABLE.wrapper} data-testid="fleet-unified-table">
      <table className={AEGIS_TABLE.table}>
        <thead className={AEGIS_TABLE.thead}>
          <tr>
            <th className={AEGIS_TABLE.th}>SIM Identity & Role</th>
            <th className={AEGIS_TABLE.th}>Live Status & Heartbeat</th>
            <th className={AEGIS_TABLE.th}>Dispatch Ramp</th>
            <th className={AEGIS_TABLE.th}>Vault Integrity</th>
            <th className={`${AEGIS_TABLE.th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className={AEGIS_TABLE.tbody}>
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
                onEdit={onEdit}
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
