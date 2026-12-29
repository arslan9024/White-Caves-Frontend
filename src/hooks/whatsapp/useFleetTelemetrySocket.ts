import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

export interface VaultQuarantineAlert {
  readonly phoneDigits: string;
  readonly reason: 'SHA256_MISMATCH_QUARANTINED' | 'VAULT_ROLLBACK';
  readonly timestamp: string;
}

export interface FleetTelemetryState {
  readonly socketConnected: boolean;
  readonly lastSyncedAt: number | null;
  readonly pollingActive: boolean;
  readonly quarantineAlerts: readonly VaultQuarantineAlert[];
  readonly latestSimStatuses: Readonly<Record<string, string>>;
}

/**
 * Single consolidated Socket.io telemetry hook for the WhatsApp Fleet.
 * Handles JWT rotation, rollback/quarantine events, and stops HTTP polling
 * once READY / NEEDS_PAIRING arrives. (AEG-003/041: Zero new React Contexts)
 */
export function useFleetTelemetrySocket(
  socketUrl: string,
  subscribeSocketAuthToken: (cb: (token: string | null) => void) => () => void
): FleetTelemetryState & { clearQuarantineAlerts: () => void } {
  const socketRef = useRef<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [pollingActive, setPollingActive] = useState(true);
  const [quarantineAlerts, setQuarantineAlerts] = useState<VaultQuarantineAlert[]>([]);
  const [latestSimStatuses, setLatestSimStatuses] = useState<Record<string, string>>({});

  const clearQuarantineAlerts = useCallback(() => {
    setQuarantineAlerts([]);
  }, []);

  useEffect(() => {
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
    socketRef.current = socket;

    const unsubscribeAuth = subscribeSocketAuthToken(token => {
      if (token) {
        socket.auth = { token };
        if (socket.connected) {
          socket.disconnect().connect();
        }
      }
    });

    socket.on('connect', () => {
      setSocketConnected(true);
      setLastSyncedAt(Date.now());
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('whatsapp:fleet:status', (payload: { phoneDigits: string; status: string }) => {
      setLastSyncedAt(Date.now());
      setLatestSimStatuses(prev => ({ ...prev, [payload.phoneDigits]: payload.status }));
      if (payload.status === 'READY' || payload.status === 'NEEDS_PAIRING') {
        setPollingActive(false);
      }
    });

    socket.on('whatsapp:vault:rollback', (payload: { phoneDigits: string }) => {
      setQuarantineAlerts(prev => [
        ...prev,
        {
          phoneDigits: payload.phoneDigits,
          reason: 'VAULT_ROLLBACK',
          timestamp: new Date().toISOString(),
        },
      ]);
    });

    socket.on('SHA256_MISMATCH_QUARANTINED', (payload: { phoneDigits: string }) => {
      setQuarantineAlerts(prev => [
        ...prev,
        {
          phoneDigits: payload.phoneDigits,
          reason: 'SHA256_MISMATCH_QUARANTINED',
          timestamp: new Date().toISOString(),
        },
      ]);
    });

    return () => {
      unsubscribeAuth();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [socketUrl, subscribeSocketAuthToken]);

  return {
    socketConnected,
    lastSyncedAt,
    pollingActive,
    quarantineAlerts,
    latestSimStatuses,
    clearQuarantineAlerts,
  };
}
