// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetMasterDetailInspector.tsx
// AEGIS V6.0 | Sticky Col 3 Docked Inspector & Mobile Drawer (< 110 lines, AEG-042)
// ============================================================================

import React from 'react';
import type { FleetSim } from '../types/fleet.types';
import {
  TuiWhatsAppPairingModal,
  type TuiWhatsAppPairingModalProps,
} from '../../../pages/serverStatus/TuiWhatsAppPairingModal';

export interface FleetMasterDetailInspectorProps {
  readonly selectedSim: FleetSim | null;
  readonly inspectorAccount: TuiWhatsAppPairingModalProps['account'];
  readonly mobileDrawerOpen: boolean;
  readonly onCloseMobileDrawer: () => void;
  readonly onReconnect: (phoneDigits: string) => void;
  readonly onEdit: (sim: FleetSim) => void;
  readonly onDelete: (phoneDigits: string) => void;
  readonly onPaired: () => void;
}

export const FleetMasterDetailInspector: React.FC<FleetMasterDetailInspectorProps> = ({
  selectedSim,
  inspectorAccount,
  mobileDrawerOpen,
  onCloseMobileDrawer,
  onReconnect,
  onEdit,
  onDelete,
  onPaired,
}) => (
  <>
    <aside className="hidden lg:col-span-4 lg:sticky lg:top-4 lg:block">
      {selectedSim && inspectorAccount ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              SIM Controls · {selectedSim.maskedPhone}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onReconnect(selectedSim.phoneDigits)}
                className="rounded-md border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Reconnect
              </button>
              <button
                type="button"
                onClick={() => onEdit(selectedSim)}
                className="rounded-md border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(selectedSim.phoneDigits)}
                className="rounded-md border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60"
              >
                Delete
              </button>
            </div>
          </div>
          <TuiWhatsAppPairingModal
            key={inspectorAccount.id}
            mode="docked"
            account={inspectorAccount}
            onClose={() => {}}
            onPaired={onPaired}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          Select a SIM row to inspect or pair.
        </div>
      )}
    </aside>

    <div className="lg:hidden">
      <TuiWhatsAppPairingModal
        mode="drawer"
        account={mobileDrawerOpen ? inspectorAccount : null}
        onClose={onCloseMobileDrawer}
        onPaired={onPaired}
      />
    </div>
  </>
);
