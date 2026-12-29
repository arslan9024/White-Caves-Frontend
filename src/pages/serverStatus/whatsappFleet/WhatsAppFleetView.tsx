// src/pages/serverStatus/whatsappFleet/WhatsAppFleetView.tsx (< 90 lines | AEG-042, AEG-043-P)
import React, { useState } from 'react';
import { Radio, Shield } from 'lucide-react';
import { WhatsAppFleetPage } from '../../../features/whatsapp/WhatsAppFleetPage';
import { FleetFaultDiagnosticDrawer } from '../../../features/whatsapp/faults/FleetFaultDiagnosticDrawer';
import {
  useFleetFaultStream,
  type FleetSocketLike,
} from '../../../features/whatsapp/faults/useFleetFaultStream';
import { FleetRolesAdminTab } from './FleetRolesAdminTab';
import { WHATSAPP_FLEET_VIEW_TABS } from './fleetRoles.constants';
import { resolveInitialFleetViewTab } from './fleetRoles.fp';
import type { WhatsAppFleetViewTab } from './fleetRoles.types';

export interface WhatsAppFleetViewProps {
  socket?: FleetSocketLike | null;
}

export const WhatsAppFleetView: React.FC<WhatsAppFleetViewProps> = ({ socket = null }) => {
  const [activeTab, setActiveTab] = useState<WhatsAppFleetViewTab>(() =>
    resolveInitialFleetViewTab(typeof window !== 'undefined' ? window.location.search : '')
  );
  const [dismissedPhoneDigits, setDismissedPhoneDigits] = useState<string | null>(null);
  const { faultsBySim } = useFleetFaultStream(socket);
  const activeFault =
    Array.from(faultsBySim.values()).find(f => f.phoneDigits !== dismissedPhoneDigits) ?? null;

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="WhatsApp Fleet Workspace Tabs"
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
      >
        {WHATSAPP_FLEET_VIEW_TABS.map(tab => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-testid={`whatsapp-fleet-tab-${tab.id}`}
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.id === 'FLEET_LIVE' ? (
                <Radio className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Shield className="h-3.5 w-3.5 text-indigo-600" />
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'ADMIN_ROLES' ? <FleetRolesAdminTab /> : <WhatsAppFleetPage />}

      <FleetFaultDiagnosticDrawer
        fault={activeFault}
        onClose={() => setDismissedPhoneDigits(activeFault?.phoneDigits ?? null)}
        onRefreshRows={() => setDismissedPhoneDigits(null)}
        onGeneratePairingCode={() => setDismissedPhoneDigits(null)}
        onForceRelaunch={() => setDismissedPhoneDigits(null)}
      />
    </div>
  );
};
