// src/pages/serverStatus/whatsappFleet/WhatsAppFleetView.tsx
import React, { useMemo, useState } from 'react';
import { FleetCommandHeader } from './FleetCommandHeader';
import { FleetRecoveryVaultDrawer } from './FleetRecoveryVaultDrawer';
import { PrimaryMasterHeroCard } from './PrimaryMasterHeroCard';
import { SecondaryFleetMatrix } from './SecondaryFleetMatrix';
import { useWhatsAppFleetSync } from './useWhatsAppFleetSync';
import { TuiWhatsAppPairingModal } from '../TuiWhatsAppPairingModal';
import type { WhatsAppFleetAccount } from '../tuiCampaigns.fp';

export const WhatsAppFleetView: React.FC = () => {
  const {
    snapshot,
    loading,
    mutating,
    connected,
    error,
    refresh,
    recoverMaster,
    recoverSim,
    pairSim,
    addSim,
    removeSim,
  } = useWhatsAppFleetSync();

  const [vaultSimId, setVaultSimId] = useState<string | null>(null);
  const [pairingSimId, setPairingSimId] = useState<string | null>(null);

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
      phone: sim.phoneE164 ?? '',
      role: sim.role === 'MASTER' ? 'Master' : 'Secondary',
      status: mappedStatus,
    };
  }, [snapshot, pairingSimId]);

  const handleOpenPairing = (simId: string, phone?: string) => {
    setPairingSimId(simId);
    void pairSim(simId, phone);
  };

  return (
    <div className="space-y-4">
      <FleetCommandHeader
        snapshot={snapshot}
        connected={connected}
        mutating={mutating || loading}
        onRefresh={() => void refresh()}
        onRecoverMaster={() => void recoverMaster()}
        onAddSim={addSim}
      />

      {error && (
        <div className="rounded border border-red-800 bg-red-950/60 px-3 py-2 font-mono text-xs text-red-200">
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
        sims={snapshot?.secondaries ?? []}
        mutating={mutating}
        onRecover={simId => void recoverSim(simId)}
        onPair={(simId, phone) => handleOpenPairing(simId, phone)}
        onRemove={simId => void removeSim(simId)}
        onOpenVault={setVaultSimId}
      />

      <FleetRecoveryVaultDrawer sim={selectedVaultSim} onClose={() => setVaultSimId(null)} />

      <TuiWhatsAppPairingModal
        account={selectedPairingAccount}
        onClose={() => setPairingSimId(null)}
        onPaired={() => void refresh()}
      />
    </div>
  );
};
