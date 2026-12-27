// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/WhatsAppFleetPage.tsx
// AEGIS V6.0 | Unified Fleet Workspace + Map Sync (< 210 lines, AEG-042)
import { WHATSAPP_FLEET_API_ROUTES } from './whatsappFleetApi.constants';
// ============================================================================

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { authFetch } from '../../utils/authFetch';
import { io, type Socket } from 'socket.io-client';
import type { FleetFilterTab, FleetRoleFilter, FleetSim, FleetSimMap, PairingStageEvent } from './types/fleet.types';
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
import { FleetSimCrudModal } from './components/FleetSimCrudModal';
import { FleetReconnectModal } from './components/FleetReconnectModal';
import { FleetUnifiedTable } from './components/FleetUnifiedTable';
import { TuiWhatsAppPairingModal } from '../../pages/serverStatus/TuiWhatsAppPairingModal';
import { selectFleetTelemetry, type FleetSimEntity } from './store/fleetStore.fp';
import './WhatsAppFleetPage.css';

export const WhatsAppFleetPage: React.FC = () => {
  const [fleetMap, setFleetMap] = useState<FleetSimMap>(() => new Map());
  const [crudModal, setCrudModal] = useState<{ mode: 'create' | 'edit'; sim?: FleetSim } | null>(
    null
  );
  const [statusFilter, setStatusFilter] = useState<FleetFilterTab>('ALL');
  const [roleFilter, setRoleFilter] = useState<FleetRoleFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pairingSimId, setPairingSimId] = useState<string | null>(null);
  const [reconnectSimId, setReconnectSimId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState<boolean>(false);
  const [isReconciling, setIsReconciling] = useState<boolean>(false);

  const fetchFleetHealth = useCallback(async () => {
    const res = await authFetch(WHATSAPP_FLEET_API_ROUTES.HEALTH);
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

    s.on('connect', () => {
      setSocketConnected(true);
      void fetchFleetHealth();
    });
    s.on('disconnect', () => setSocketConnected(false));
    s.on('whatsapp:fleet:update', handleLiveStatus);
    s.on('whatsapp:fleet:updated', handleLiveStatus);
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
    s.on(
      'whatsapp:fleet:fallback-pairing',
      (payload: { simId?: string; autoOpenDrawer?: boolean }) => {
        if (payload?.simId && payload?.autoOpenDrawer) {
          setReconnectSimId(null);
          setPairingSimId(payload.simId);
        }
      }
    );

    return () => {
      s.disconnect();
    };
  }, [fetchFleetHealth]);

  const counts = useMemo(() => computeFleetStatusCounts(fleetMap), [fleetMap]);
  const visibleSims = useMemo(
    () => selectFilteredSortedSims(fleetMap, statusFilter, searchQuery, roleFilter),
    [fleetMap, statusFilter, searchQuery, roleFilter]
  );
  const allSimsSorted = useMemo(() => selectFilteredSortedSims(fleetMap, 'ALL', ''), [fleetMap]);
  const activePairingSim = pairingSimId ? (fleetMap.get(pairingSimId) ?? null) : null;
  const activeReconnectSim = reconnectSimId ? (fleetMap.get(reconnectSimId) ?? null) : null;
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

  const handleSyncVault = useCallback((simId: string) => {
    setReconnectSimId(simId);
  }, []);

  const handleExecuteReconnect = useCallback(
    async (
      simId: string
    ): Promise<{
      ok: boolean;
      status?: string;
      mode?: string;
      locksCleaned?: number;
      restoredFromVault?: boolean;
      error?: string;
    }> => {
      try {
        const res = await authFetch(WHATSAPP_FLEET_API_ROUTES.fleetReconnect(simId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        });
        const body = (await res.json().catch(() => ({}))) as {
          status?: string;
          error?: string;
          message?: string;
          data?: {
            status?: string;
            mode?: string;
            locksCleaned?: number;
            restoredFromVault?: boolean;
            error?: string;
          };
        };
        const resolvedStatus = body.data?.status ?? body.status;
        const resolvedError = body.data?.error ?? body.error ?? body.message;
        await fetchFleetHealth();
        return {
          ok: res.ok && resolvedStatus === 'READY',
          status: resolvedStatus,
          mode: body.data?.mode,
          locksCleaned: body.data?.locksCleaned,
          restoredFromVault: body.data?.restoredFromVault,
          error: resolvedError,
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Reconnect failed' };
      }
    },
    [fetchFleetHealth]
  );

  const handleDisconnect = useCallback(
    async (simId: string): Promise<{ ok: boolean; error?: string }> => {
      const res = await authFetch(WHATSAPP_FLEET_API_ROUTES.simPairingAbort(simId), {
        method: 'POST',
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
        return { ok: false, error: body.error ?? body.message ?? `HTTP ${res.status}` };
      }
      await fetchFleetHealth();
      return { ok: true };
    },
    [fetchFleetHealth]
  );

  const confirmDelete = useCallback(async () => {
    if (!deleteTargetId) return;
    const simId = deleteTargetId;
    setDeleteTargetId(null);
    const res = await authFetch(WHATSAPP_FLEET_API_ROUTES.sim(simId), {
      method: 'DELETE',
    });
    if (res.ok) {
      setFleetMap(prev => removeFleetSim(prev, simId));
    }
  }, [deleteTargetId]);

  const handleModalClose = useCallback(
    (shouldReconcile: boolean) => {
      setPairingSimId(null);
      if (shouldReconcile) void fetchFleetHealth();
    },
    [fetchFleetHealth]
  );

  return (
    <div className="wc-fleet-page">
      <div className="wc-fleet-header-wrap">
        <FleetCommandHeader
          telemetry={telemetry}
          socketConnected={socketConnected}
          isReconciling={isReconciling}
          onReconcile={handleReconcile}
          onAddSim={() => setCrudModal({ mode: 'create' })}
        />
      </div>

      <div className="wc-fleet-body">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Fleet</h2>
          <FleetControlToolbar
            statusFilter={statusFilter}
            roleFilter={roleFilter}
            counts={counts}
            searchQuery={searchQuery}
            onFilterChange={setStatusFilter}
            onRoleFilterChange={setRoleFilter}
            onSearchChange={setSearchQuery}
          />
        </div>
        <FleetUnifiedTable
          sims={visibleSims}
          onPair={setPairingSimId}
          onEdit={sim => setCrudModal({ mode: 'edit', sim })}
          onSyncVault={handleSyncVault}
          onDisconnect={handleDisconnect}
          onDelete={setDeleteTargetId}
        />
      </div>

      <FleetSimCrudModal
        isOpen={crudModal !== null}
        mode={crudModal?.mode ?? 'create'}
        initialSim={crudModal?.sim ?? null}
        simCount={allSimsSorted.length}
        onClose={() => setCrudModal(null)}
        onSimUpserted={sim => {
          setFleetMap(prev => upsertFleetSim(prev, sim));
          void fetchFleetHealth();
        }}
      />

      <TuiWhatsAppPairingModal
        account={pairingAccount}
        onClose={() => handleModalClose(true)}
        onPaired={fetchFleetHealth}
      />

      <FleetReconnectModal
        sim={activeReconnectSim}
        onClose={() => setReconnectSimId(null)}
        onReconnect={handleExecuteReconnect}
        onOpenPairing={simId => setPairingSimId(simId)}
      />

      {deleteTargetId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fleet-delete-confirm-title"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950">
            <h2
              id="fleet-delete-confirm-title"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Remove SIM Slot?
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              This will permanently remove{' '}
              <span className="font-mono font-semibold">{deleteTargetId}</span> from the fleet.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Delete SIM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
