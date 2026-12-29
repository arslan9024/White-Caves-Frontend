/**
 * useFleetTelemetrySocket.ts — Live Socket.io subscription + manual control actions
 * for `fleet:health` and `whatsapp:session:recovery`.
 * AEG-042 (<350 lines)
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { authFetch } from '../../utils/authFetch';
import { resolveSocketUrl } from '../../config/socketConfig';
import { getActiveSocketAuthToken, subscribeSocketAuthToken } from '../../services/socketAuthSync';
import { FLEET_SOCKET_PATH } from './whatsappFleet/fleetRoles.constants';
import { maskPhoneDigitsForDisplay } from '../../../shared/domain/whatsappPhoneDigits.fp';
import {
  appendBoundedRecoveryEvent,
  isNewerFleetSnapshot,
  isNewerRecoveryEvent,
  type FleetHealthSnapshotDto,
  type VaultVerifyResultDto,
  type WhatsAppSessionRecoveryEventDto,
} from './fleetTelemetry.fp';

export type FleetBootStageDto =
  'CLEANING_LOCKS' | 'RESTORING_VAULT' | 'RECONNECTING' | 'READY' | 'NEEDS_PAIRING';

export interface FleetBootProgressDto {
  phoneDigits: string;
  maskedPhoneDigits?: string;
  maskedPhone?: string;
  stage: FleetBootStageDto;
  isPrimaryMaster: boolean;
  attempt: number;
  detail?: string;
  timestamp: string;
}

export function useFleetTelemetrySocket() {
  const [snapshot, setSnapshot] = useState<FleetHealthSnapshotDto | null>(null);
  const [recoveryEvents, setRecoveryEvents] = useState<
    Record<string, WhatsAppSessionRecoveryEventDto[]>
  >({});
  const [bootProgressBySim, setBootProgressBySim] = useState<Record<string, FleetBootProgressDto>>(
    {}
  );
  const [actionBusySim, setActionBusySim] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const lastSnapshotGenRef = useRef<number>(0);
  const lastRecoveryGenBySimRef = useRef<Record<string, number>>({});

  const fetchInitialSnapshot = useCallback(async () => {
    try {
      const res = await authFetch('/api/whatsapp/fleet/health');
      if (!res.ok) return;
      const json = (await res.json()) as {
        success?: boolean;
        data?: FleetHealthSnapshotDto;
      };
      if (json?.data && isNewerFleetSnapshot(json.data.generation, lastSnapshotGenRef.current)) {
        lastSnapshotGenRef.current = json.data.generation;
        setSnapshot(json.data);
      }
    } catch (err) {
      console.warn('[useFleetTelemetrySocket] Initial snapshot sync failed', err);
    }
  }, []);

  useEffect(() => {
    void fetchInitialSnapshot();
    const token = getActiveSocketAuthToken();
    const socket = io(resolveSocketUrl(), {
      path: FLEET_SOCKET_PATH,
      withCredentials: true,
      transports: ['websocket', 'polling'],
      ...(token ? { auth: { token } } : {}),
    });

    const unsubscribeAuth = subscribeSocketAuthToken(nextToken => {
      socket.auth = nextToken ? { token: nextToken } : {};
      socket.disconnect();
      socket.connect?.();
    });

    socket.on('connect', () => {
      void fetchInitialSnapshot();
    });

    socket.on('reconnect', () => {
      void fetchInitialSnapshot();
    });

    socket.on('whatsapp:probation:transition', () => {
      void fetchInitialSnapshot();
    });

    socket.on('fleet:health', (incoming: FleetHealthSnapshotDto) => {
      if (incoming && isNewerFleetSnapshot(incoming.generation, lastSnapshotGenRef.current)) {
        lastSnapshotGenRef.current = incoming.generation;
        setSnapshot(incoming);
      }
    });

    socket.on('whatsapp:session:recovery', (incoming: WhatsAppSessionRecoveryEventDto) => {
      if (!incoming?.phoneDigits) return;
      const prevGen = lastRecoveryGenBySimRef.current[incoming.phoneDigits] ?? 0;
      if (!isNewerRecoveryEvent(incoming.pairingGeneration, prevGen)) return;
      lastRecoveryGenBySimRef.current[incoming.phoneDigits] = incoming.pairingGeneration;
      setRecoveryEvents(prev => ({
        ...prev,
        [incoming.phoneDigits]: appendBoundedRecoveryEvent(
          prev[incoming.phoneDigits] ?? [],
          incoming
        ),
      }));
    });

    socket.on('whatsapp:fleet:boot-progress', (incoming: FleetBootProgressDto) => {
      const bootKey = incoming?.maskedPhoneDigits ?? incoming?.maskedPhone ?? incoming?.phoneDigits;
      if (!bootKey) return;
      setBootProgressBySim(prev => ({
        ...prev,
        [bootKey]: incoming,
      }));
    });

    return () => {
      unsubscribeAuth();
      socket.disconnect();
    };
  }, [fetchInitialSnapshot]);

  const resetCooldown = useCallback(async (phoneDigits: string) => {
    setActionBusySim(phoneDigits);
    setFeedbackMsg(null);
    try {
      const res = await authFetch(
        `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/cooldown/reset`,
        { method: 'POST' }
      );
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: { snapshot?: FleetHealthSnapshotDto };
      };
      if (!res.ok) {
        setFeedbackMsg(json?.error ?? `Cooldown reset failed (${res.status})`);
        return;
      }
      if (json?.data?.snapshot) {
        lastSnapshotGenRef.current = json.data.snapshot.generation;
        setSnapshot(json.data.snapshot);
      }
      setFeedbackMsg(`Cooldown cleared for ${maskPhoneDigitsForDisplay(phoneDigits)}`);
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Cooldown reset failed');
    } finally {
      setActionBusySim(null);
    }
  }, []);

  const verifyVault = useCallback(async (phoneDigits: string) => {
    setActionBusySim(phoneDigits);
    setFeedbackMsg(null);
    try {
      const res = await authFetch(
        `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/vault/verify`,
        {
          method: 'POST',
        }
      );
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: VaultVerifyResultDto;
      };
      if (!res.ok || !json?.data) {
        setFeedbackMsg(json?.error ?? `Vault verify failed (${res.status})`);
        return;
      }
      const { valid, generationsAvailable, issues } = json.data;
      const masked = maskPhoneDigitsForDisplay(phoneDigits);
      setFeedbackMsg(
        valid
          ? `Vault OK (${masked}): ${generationsAvailable.join(', ')}`
          : `Vault issues (${masked}): ${issues.join(', ')}`
      );
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Vault verify failed');
    } finally {
      setActionBusySim(null);
    }
  }, []);

  return {
    snapshot,
    recoveryEvents,
    bootProgressBySim,
    actionBusySim,
    feedbackMsg,
    resetCooldown,
    verifyVault,
  };
}
