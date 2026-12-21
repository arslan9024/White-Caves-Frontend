// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/WhatsAppFleetPage.tsx
// AEGIS V6.0 | Unified Two-Tab Workspace + Deduplicated Filter Toolbar + Map Sync
// ============================================================================

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { FleetFilterTab, FleetSim, FleetSimMap, PairingStageEvent } from './types/fleet.types';
import {
  applyStageEventToMap,
  computeFleetStatusCounts,
  hydrateFleetMap,
  removeFleetSim,
  selectFilteredSortedSims,
  upsertFleetSim,
} from './logic/fleetMapStore.fp';
import { FleetSimCrudTab } from './components/FleetSimCrudTab';
import { FleetCommandHeader } from './components/FleetCommandHeader';
import { TuiWhatsAppPairingModal } from './components/TuiWhatsAppPairingModal';
import { selectFleetTelemetry, type FleetSimEntity } from './store/fleetStore.fp';

const FILTER_TABS: readonly FleetFilterTab[] = [
  'ALL',
  'READY',
  'NEEDS_PAIRING',
  'COOLDOWN',
  'DISCONNECTED',
  'UNDER_REVIEW',
];

export const WhatsAppFleetPage: React.FC = () => {
  const [fleetMap, setFleetMap] = useState<FleetSimMap>(() => new Map());
  const [activeTab, setActiveTab] = useState<'FLEET' | 'CRUD'>('FLEET');
  const [statusFilter, setStatusFilter] = useState<FleetFilterTab>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pairingSimId, setPairingSimId] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isReconciling, setIsReconciling] = useState<boolean>(false);

  const fetchFleetHealth = useCallback(async () => {
    const res = await fetch('/api/whatsapp/fleet/health');
    if (!res.ok) return;
    const data = await res.json();
    const list: FleetSim[] = Array.isArray(data?.sims) ? data.sims : [];
    setFleetMap(hydrateFleetMap(list));
  }, []);

  useEffect(() => {
    void fetchFleetHealth();
    const s = io({ path: '/socket.io' });
    setSocket(s);

    s.on('whatsapp:fleet:update', () => {
      void fetchFleetHealth();
    });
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

  const handleModalClose = useCallback(
    (shouldReconcile: boolean) => {
      setPairingSimId(null);
      if (shouldReconcile) void fetchFleetHealth();
    },
    [fetchFleetHealth]
  );

  return (
    <div className="space-y-5 p-4">
      <FleetCommandHeader
        telemetry={telemetry}
        isReconciling={isReconciling}
        onReconcile={handleReconcile}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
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
            Add & Manage SIMs (CRUD)
          </button>
        </div>
      </div>

      {activeTab === 'FLEET' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {FILTER_TABS.map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                    statusFilter === tab
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              ))}
            </div>
            <input
              type="search"
              placeholder="Search SIM ID, role, masked phone..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs sm:w-64 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">SIM ID / Label</th>
                  <th className="px-4 py-2.5">Number</th>
                  <th className="px-4 py-2.5">Lifecycle Status</th>
                  <th className="px-4 py-2.5">3-Way Verified</th>
                  <th className="px-4 py-2.5 text-right">Lifecycle Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {visibleSims.map(sim => (
                  <tr key={sim.simId} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                    <td className="px-4 py-2.5 font-semibold">{sim.role}</td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium">{sim.label}</div>
                      <div className="font-mono text-[11px] text-slate-500">{sim.simId}</div>
                    </td>
                    <td className="px-4 py-2.5 font-mono">{sim.maskedPhone}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] dark:bg-slate-800">
                        {sim.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">{sim.threeWayVerified ? 'YES' : 'NO'}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setPairingSimId(sim.simId)}
                        className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        {sim.status === 'READY' ? 'Verify / Re-Pair' : 'Pair Device'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <FleetSimCrudTab
          sims={allSimsSorted}
          onSimUpserted={sim => setFleetMap(prev => upsertFleetSim(prev, sim))}
          onSimDeleted={id => setFleetMap(prev => removeFleetSim(prev, id))}
        />
      )}

      <TuiWhatsAppPairingModal
        sim={activePairingSim}
        socket={socket}
        onClose={handleModalClose}
        onStageEvent={evt => setFleetMap(prev => applyStageEventToMap(prev, evt))}
      />
    </div>
  );
};
