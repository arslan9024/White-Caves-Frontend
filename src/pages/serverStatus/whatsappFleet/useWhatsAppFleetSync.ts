// src/pages/serverStatus/whatsappFleet/useWhatsAppFleetSync.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { FleetSnapshotDTO } from './whatsappFleet.types';
import { shouldAcceptFleetUpdate } from './fleetLifecycle.fp';
import { authFetch } from '../../../utils/authFetch';
import { resolveSocketUrl } from '../../../config/socketConfig';
import {
  getActiveSocketAuthToken,
  subscribeSocketAuthToken,
} from '../../../services/socketAuthSync';

import {
  buildFleetPairUrl,
  buildFleetReconnectUrl,
  buildFleetSimDeleteUrl,
  FLEET_MASTER_RECOVER_API,
  FLEET_SIMS_API,
  FLEET_SNAPSHOT_API,
  FLEET_SOCKET_EVENTS,
  FLEET_SOCKET_PATH,
} from './fleetRoles.constants';

export interface UseWhatsAppFleetSyncResult {
  snapshot: FleetSnapshotDTO | null;
  loading: boolean;
  mutating: boolean;
  connected: boolean;
  error: string | null;
  localSeq: number;
  refresh: () => Promise<void>;
  recoverMaster: () => Promise<void>;
  recoverSim: (phoneDigits: string) => Promise<void>;
  pairSim: (phoneDigits: string, phoneNumber?: string) => Promise<void>;
  addSim: (phoneNumber: string, label?: string) => Promise<void>;
  removeSim: (phoneDigits: string) => Promise<void>;
}

export function useWhatsAppFleetSync(): UseWhatsAppFleetSyncResult {
  const [snapshot, setSnapshot] = useState<FleetSnapshotDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const localSeqRef = useRef(0);

  const applySnapshot = useCallback((incoming: FleetSnapshotDTO | null | undefined) => {
    if (!incoming || !shouldAcceptFleetUpdate(localSeqRef.current, incoming.seq)) return;
    localSeqRef.current = incoming.seq;
    setSnapshot(incoming);
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await authFetch(FLEET_SNAPSHOT_API);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      applySnapshot(json.data as FleetSnapshotDTO);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load fleet snapshot');
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    void refresh();
    const token = getActiveSocketAuthToken();
    const socket: Socket = io(resolveSocketUrl(), {
      path: FLEET_SOCKET_PATH,
      withCredentials: true,
      transports: ['websocket', 'polling'],
      ...(token ? { auth: { token } } : {}),
    });
    socket.on('connect', () => {
      setConnected(true);
      localSeqRef.current = 0;
      void refresh();
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on(FLEET_SOCKET_EVENTS.SNAPSHOT, (payload: FleetSnapshotDTO) => {
      applySnapshot(payload);
    });
    const unsubscribeAuth = subscribeSocketAuthToken(nextToken => {
      socket.auth = nextToken ? { token: nextToken } : {};
      socket.disconnect();
      socket.connect?.();
    });
    return () => {
      unsubscribeAuth();
      socket.disconnect();
    };
  }, [refresh, applySnapshot]);

  const runMutation = useCallback(
    async (url: string, init: RequestInit) => {
      setMutating(true);
      setError(null);
      try {
        const res = await authFetch(url, {
          headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
          ...init,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json?.success === false) {
          throw new Error(json?.error || `HTTP ${res.status}`);
        }
        await refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Fleet mutation failed');
      } finally {
        setMutating(false);
      }
    },
    [refresh]
  );

  const recoverMaster = useCallback(
    () =>
      runMutation(FLEET_MASTER_RECOVER_API, {
        method: 'POST',
        body: '{}',
        signal: AbortSignal.timeout(60_000),
      }),
    [runMutation]
  );

  const recoverSim = useCallback(
    (phoneDigits: string) =>
      runMutation(buildFleetReconnectUrl(phoneDigits), {
        method: 'POST',
        body: '{}',
        signal: AbortSignal.timeout(60_000),
      }),
    [runMutation]
  );

  const pairSim = useCallback(
    (phoneDigits: string, phoneNumber?: string) =>
      runMutation(buildFleetPairUrl(phoneDigits), {
        method: 'POST',
        body: JSON.stringify({ phoneNumber }),
      }),
    [runMutation]
  );

  const addSim = useCallback(
    (phoneNumber: string, label?: string) =>
      runMutation(FLEET_SIMS_API, {
        method: 'POST',
        body: JSON.stringify({ phoneNumber, label }),
      }),
    [runMutation]
  );

  const removeSim = useCallback(
    (phoneDigits: string) =>
      runMutation(buildFleetSimDeleteUrl(phoneDigits), {
        method: 'DELETE',
      }),
    [runMutation]
  );

  return {
    snapshot,
    loading,
    mutating,
    connected,
    error,
    localSeq: snapshot?.seq ?? 0,
    refresh,
    recoverMaster,
    recoverSim,
    pairSim,
    addSim,
    removeSim,
  };
}
