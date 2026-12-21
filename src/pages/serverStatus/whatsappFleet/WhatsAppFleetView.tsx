// src/pages/serverStatus/whatsappFleet/WhatsAppFleetView.tsx (< 350 lines | AEG-042, AEG-043-P)
import React, { useMemo, useState } from 'react';
import { Radio, Shield } from 'lucide-react';
import { FleetCommandHeader } from './FleetCommandHeader';
import { FleetRecoveryVaultDrawer } from './FleetRecoveryVaultDrawer';
import { FleetRolesAdminTab } from './FleetRolesAdminTab';
import { PrimaryMasterHeroCard } from './PrimaryMasterHeroCard';
import { SecondaryFleetMatrix } from './SecondaryFleetMatrix';
import { WHATSAPP_FLEET_VIEW_TABS } from './fleetRoles.constants';
import { filterFleetSims, type FleetFilterPill } from './fleetLifecycle.fp';
import { resolveInitialFleetViewTab, resolveSafeMaskedPhone } from './fleetRoles.fp';
import type { WhatsAppFleetViewTab } from './fleetRoles.types';
import { useWhatsAppFleetSync } from './useWhatsAppFleetSync';
import { TuiWhatsAppPairingModal } from '../TuiWhatsAppPairingModal';
import type { WhatsAppFleetAccount } from '../tuiCampaigns.fp';

export const WhatsAppFleetView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WhatsAppFleetViewTab>(() =>
    resolveInitialFleetViewTab(typeof window !== 'undefined' ? window.location.search : '')
  );

  const {
    snapshot,
    loading,
    mutating,
    connected,
    error,
    refresh,
    recoverMaster,
    recoverSim,
    addSim,
    removeSim,
  } = useWhatsAppFleetSync();

  const [vaultSimId, setVaultSimId] = useState<string | null>(null);
  const [pairingSimId, setPairingSimId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FleetFilterPill>('ALL');

  const filteredSecondaries = useMemo(
    () => filterFleetSims(snapshot?.secondaries ?? [], activeFilter),
    [snapshot?.secondaries, activeFilter]
  );

  const selectedVaultSim = useMemo(
    () => snapshot?.sims.find(s => s.simId === vaultSimId) ?? null,
    [snapshot, vaultSimId]
  );

  const selectedPairingAccount = useMemo<WhatsAppFleetAccount | null>(() => {
    const sim = snapshot?.sims.find(s => s.simId === pairingSimId);
    if (!sim) return null;
    const mappedStatus: WhatsAppFleetAccount['status'] =
      sim.status === 'READY' || sim.status === 'CONNECTED' || sim.status === 'AUTHENTICATED'
        ? 'ONLINE'
        : sim.status === 'PAIRING' || sim.status === 'SYNCING'
          ? 'PAIRING'
          : 'OFFLINE';
    return {
      id: sim.simId,
      label: sim.label,
      phone: resolveSafeMaskedPhone(sim),
      role: sim.role === 'MASTER' ? 'Master' : 'Secondary',
      status: mappedStatus,
    };
  }, [snapshot, pairingSimId]);

  const handleOpenPairing = (simId: string, _phone?: string) => {
    setPairingSimId(simId);
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="WhatsApp Fleet Views"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3"
      >
        {WHATSAPP_FLEET_VIEW_TABS.map(tab => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`whatsapp-fleet-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition ${
                isSelected
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.id === 'FLEET_LIVE' ? (
                <Radio className="h-3.5 w-3.5" />
              ) : (
                <Shield className="h-3.5 w-3.5" />
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'ADMIN_ROLES' ? (
        <FleetRolesAdminTab />
      ) : (
        <>
          <FleetCommandHeader
            snapshot={snapshot}
            connected={connected}
            mutating={mutating || loading}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            onRefresh={() => void refresh()}
            onRecoverMaster={() => void recoverMaster()}
            onAddSim={addSim}
          />

          {error && (
            <div
              role="alert"
              className="rounded border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-3 py-2 font-mono text-xs text-red-700 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <PrimaryMasterHeroCard
            master={snapshot?.master ?? null}
            mutating={mutating}
            onRecoverMaster={() => void recoverMaster()}
            onPairMaster={(simId, phone) => handleOpenPairing(simId, phone)}
            onOpenVault={setVaultSimId}
          />

          <SecondaryFleetMatrix
            sims={filteredSecondaries}
            mutating={mutating}
            onRecover={simId => void recoverSim(simId)}
            onPair={(simId, phone) => handleOpenPairing(simId, phone)}
            onRemove={simId => void removeSim(simId)}
            onOpenVault={setVaultSimId}
          />

          <FleetRecoveryVaultDrawer sim={selectedVaultSim} onClose={() => setVaultSimId(null)} />

          <TuiWhatsAppPairingModal
            account={selectedPairingAccount}
            onClose={() => {
              setPairingSimId(null);
              void refresh();
            }}
            onPaired={() => void refresh()}
          />
        </>
      )}
    </div>
  );
};
