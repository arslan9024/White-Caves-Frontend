// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/WhatsAppFleetPage.tsx
// AEGIS V6.0 | Unified Fleet Workspace + Map Sync (< 210 lines, AEG-042)
// ============================================================================

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { authFetch } from '../../utils/authFetch';
import { io, type Socket } from 'socket.io-client';
import type { FleetFilterTab, FleetSim, FleetSimMap, PairingStageEvent } from './types/fleet.types';
import {
  applyLiveStatusEventToMap,
  applyStageEventToMap,
  computeFleetStatusCounts,
  hydrateFleetMap,
  removeFleetSim,
  selectFilteredSortedSims,
  upsertFleetSim,
  type LiveFleetStatusPayload,
} from './logic/fleetMapStore.fp';
import { FleetCommandHeader } from './components/FleetCommandHeader';
import { FleetControlToolbar } from './components/FleetControlToolbar';
import { FleetSimCrudTab } from './components/FleetSimCrudTab';
import { FleetUnifiedTable } from './components/FleetUnifiedTable';
import { TuiWhatsAppPairingModal } from '../../pages/serverStatus/TuiWhatsAppPairingModal';
import { selectFleetTelemetry, type FleetSimEntity } from './store/fleetStore.fp';

export const WhatsAppFleetPage: React.FC = () => {
  const [fleetMap, setFleetMap] = useState<FleetSimMap>(() => new Map());
  const [activeTab, setActiveTab] = useState<'FLEET' | 'CRUD'>('FLEET');
  const [statusFilter, setStatusFilter] = useState<FleetFilterTab>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pairingSimId, setPairingSimId] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState<boolean>(false);
  const [isReconciling, setIsReconciling] = useState<boolean>(false);

  const fetchFleetHealth = useCallback(async () => {
    const res = await authFetch('/api/whatsapp/fleet/health');
    if (!res.ok) return;
    const data = await res.json();
    const rawSims = data?.data?.sims ?? data?.sims;
    const list: FleetSim[] = Array.isArray(rawSims) ? rawSims : [];
    setFleetMap(hydrateFleetMap(list));
  }, []);

  useEffect(() => {
    void fetchFleetHealth();
    const s = io({ path: '/socket.io', withCredentials: true });
    setSocket(s);

    const handleLiveStatus = (payload: LiveFleetStatusPayload & { sims?: FleetSim[] }) => {
      if (Array.isArray(payload?.sims)) {
        setFleetMap(hydrateFleetMap(payload.sims));
      } else if (payload?.simId || payload?.sessionId) {
        setFleetMap(prev => applyLiveStatusEventToMap(prev, payload));
      } else {
        void fetchFleetHealth();
      }
    };

    s.on('connect', () => setSocketConnected(true));
    s.on('disconnect', () => setSocketConnected(false));
    s.on('whatsapp:fleet:update', handleLiveStatus);
    s.on('whatsapp:fleet:status', handleLiveStatus);
    s.on('whatsapp:fleet:pairing', handleLiveStatus);
    s.on('whatsapp:fleet:heartbeat', handleLiveStatus);
    s.on('whatsapp:fleet:snapshot', (payload: { sims?: FleetSim[] }) => {
      if (Array.isArray(payload?.sims)) {
        setFleetMap(hydrateFleetMap(payload.sims));
      } else {
        void fetchFleetHealth();
      }
    });
    s.on('whatsapp:session:stage', (evt: PairingStageEvent) => {
      setFleetMap(prev => applyStageEventToMap(prev, evt));
    });

    return () => {
      s.disconnect();
    };
  }, [fetchFleetHealth]);

  const counts = useMemo(() => computeFleetStatusCounts(fleetMap), [fleetMap]);
  const visibleSims = useMemo(
    () => selectFilteredSortedSims(fleetMap, statusFilter, searchQuery),
    [fleetMap, statusFilter, searchQuery]
  );
  const allSimsSorted = useMemo(() => selectFilteredSortedSims(fleetMap, 'ALL', ''), [fleetMap]);
  const activePairingSim = pairingSimId ? (fleetMap.get(pairingSimId) ?? null) : null;
  const pairingAccount = useMemo(
    () =>
      activePairingSim
        ? {
            id: activePairingSim.simId,
            phone: activePairingSim.phoneNumber ?? '',
            label: activePairingSim.label ?? activePairingSim.simId,
            role: activePairingSim.role,
            status: activePairingSim.status,
          }
        : null,
    [
      activePairingSim?.simId,
      activePairingSim?.phoneNumber,
      activePairingSim?.label,
      activePairingSim?.role,
      activePairingSim?.status,
    ]
  );

  const telemetry = useMemo(() => {
    const entityMap = new Map<string, FleetSimEntity>();
    for (const [id, sim] of fleetMap.entries()) {
      entityMap.set(id, {
        id,
        slotIndex: 0,
        label: sim.label,
        role: (sim.role as FleetSimEntity['role']) || 'AGENT',
        phoneMasked: sim.maskedPhone,
        phoneHash: '',
        status: (sim.status as FleetSimEntity['status']) || 'DISCONNECTED',
        deviceLinked: sim.deviceLinked,
        dailySent: 0,
        dailyCap: 0,
        vaultShards: '',
        connectedAt: sim.updatedAt ? Date.parse(sim.updatedAt) : null,
        lastHeartbeatAt: sim.updatedAt ? Date.parse(sim.updatedAt) : Date.now(),
      });
    }
    return selectFleetTelemetry(entityMap);
  }, [fleetMap]);

  const handleReconcile = useCallback(async () => {
    setIsReconciling(true);
    try {
      await fetchFleetHealth();
    } finally {
      setIsReconciling(false);
    }
  }, [fetchFleetHealth]);

  const handleSyncVault = useCallback(
    async (simId: string) => {
      await authFetch(`/api/whatsapp/fleet/${encodeURIComponent(simId)}/sync-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      await fetchFleetHealth();
    },
    [fetchFleetHealth]
  );

  const handleDisconnect = useCallback(
    async (simId: string) => {
      await authFetch(`/api/whatsapp/fleet/${encodeURIComponent(simId)}/reconnect`, {
        method: 'POST',
      });
      await fetchFleetHealth();
    },
    [fetchFleetHealth]
  );

  const handleDelete = useCallback(async (simId: string) => {
    const res = await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setFleetMap(prev => removeFleetSim(prev, simId));
    }
  }, []);

  const handleModalClose = useCallback(
    (shouldReconcile: boolean) => {
      setPairingSimId(null);
      if (shouldReconcile) void fetchFleetHealth();
    },
    [fetchFleetHealth]
  );

  return (
    <div className="space-y-3 overflow-x-hidden">
      <div className="space-y-3 mb-4">
        <FleetCommandHeader
          telemetry={telemetry}
          socketConnected={socketConnected}
          isReconciling={isReconciling}
          onReconcile={handleReconcile}
          onAddSim={() => setActiveTab('CRUD')}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2.5 dark:border-slate-800">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('FLEET')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                activeTab === 'FLEET'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900'
              }`}
            >
              Fleet Management ({counts.ALL})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('CRUD')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                activeTab === 'CRUD'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900'
              }`}
            >
              Add &amp; Manage SIMs (CRUD)
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'FLEET' ? (
        <div className="space-y-3">
          <FleetControlToolbar
            statusFilter={statusFilter}
            counts={counts}
            searchQuery={searchQuery}
            onFilterChange={setStatusFilter}
            onSearchChange={setSearchQuery}
          />
          <FleetUnifiedTable
            sims={visibleSims}
            onPair={setPairingSimId}
            onSyncVault={handleSyncVault}
            onDisconnect={handleDisconnect}
            onDelete={handleDelete}
          />
        </div>
      ) : (
        <FleetSimCrudTab
          sims={allSimsSorted}
          onSimUpserted={sim => {
            setFleetMap(prev => upsertFleetSim(prev, sim));
            void fetchFleetHealth();
          }}
          onSimDeleted={id => {
            setFleetMap(prev => removeFleetSim(prev, id));
            void fetchFleetHealth();
          }}
        />
      )}

      <TuiWhatsAppPairingModal
        account={pairingAccount}
        onClose={() => handleModalClose(true)}
        onPaired={fetchFleetHealth}
      />
    </div>
  );
};
