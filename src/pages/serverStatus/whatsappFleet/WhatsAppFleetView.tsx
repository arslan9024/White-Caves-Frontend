// src/pages/serverStatus/whatsappFleet/WhatsAppFleetView.tsx (< 350 lines | AEG-042, AEG-043-P)
import React, { useMemo, useState } from 'react';
import { Radio, Shield } from 'lucide-react';
import { FleetCommandHeader } from './FleetCommandHeader';
import { FleetRecoveryVaultDrawer } from './FleetRecoveryVaultDrawer';
import { FleetRolesAdminTab } from './FleetRolesAdminTab';
import { PrimaryMasterHeroCard } from './PrimaryMasterHeroCard';
import { SecondaryFleetMatrix } from './SecondaryFleetMatrix';
import { WhatsAppFleetFilterBar } from './WhatsAppFleetFilterBar';
import { WHATSAPP_FLEET_VIEW_TABS } from './fleetRoles.constants';
import { filterFleetSims as filterFleetByPill, type FleetFilterPill } from './fleetLifecycle.fp';
import {
  filterFleetSims,
  type FleetRoleTierFilter,
  type FleetStatusFilter,
} from '../../../features/whatsapp-fleet/utils/filterFleetSims.fp';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FleetStatusFilter>('ALL');
  const [roleTierFilter, setRoleTierFilter] = useState<FleetRoleTierFilter>('ALL');

  const resetToolbarFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setRoleTierFilter('ALL');
  };

  const masterSim = useMemo(() => {
    if (snapshot?.masterKey && snapshot?.accountsByKey) {
      return snapshot.accountsByKey[snapshot.masterKey] ?? snapshot.master ?? null;
    }
    return snapshot?.master ?? null;
  }, [snapshot]);

  const secondarySims = useMemo(() => {
    const raw =
      snapshot?.secondaryKeys && snapshot?.accountsByKey
        ? snapshot.secondaryKeys
            .map(key => snapshot.accountsByKey?.[key])
            .filter((sim): sim is NonNullable<typeof sim> => Boolean(sim))
        : (snapshot?.secondaries ?? []);
    return raw.filter(
      sim => resolveSafeMaskedPhone(sim) !== '***0000' && !/(?:^|\D)0000$/.test(sim.simId)
    );
  }, [snapshot]);

  const totalSecondaries = secondarySims.length;

  const filteredSecondaries = useMemo(() => {
    const pillFiltered = filterFleetByPill(secondarySims, activeFilter);
    return filterFleetSims(pillFiltered, {
      searchQuery,
      status: statusFilter,
      roleTier: roleTierFilter,
    });
  }, [secondarySims, activeFilter, searchQuery, statusFilter, roleTierFilter]);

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
            master={masterSim}
            mutating={mutating}
            onRecoverMaster={() => void recoverMaster()}
            onPairMaster={(simId, phone) => handleOpenPairing(simId, phone)}
            onOpenVault={setVaultSimId}
          />

          <WhatsAppFleetFilterBar
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            roleTierFilter={roleTierFilter}
            shownCount={filteredSecondaries.length}
            totalCount={totalSecondaries}
            onSearchChange={setSearchQuery}
            onStatusChange={setStatusFilter}
            onRoleTierChange={setRoleTierFilter}
            onReset={resetToolbarFilters}
          />

          {totalSecondaries > 0 && filteredSecondaries.length === 0 ? (
            <div
              data-testid="fleet-empty-filter-state"
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-4 py-8 text-center"
            >
              <p className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                No SIMs match the active search or filter criteria.
              </p>
              <button
                type="button"
                onClick={resetToolbarFilters}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <SecondaryFleetMatrix
              sims={filteredSecondaries}
              mutating={mutating}
              onRecover={simId => void recoverSim(simId)}
              onPair={(simId, phone) => handleOpenPairing(simId, phone)}
              onRemove={simId => void removeSim(simId)}
              onOpenVault={setVaultSimId}
            />
          )}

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
