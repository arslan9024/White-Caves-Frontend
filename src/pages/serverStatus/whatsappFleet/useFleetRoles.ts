// src/pages/serverStatus/whatsappFleet/useFleetRoles.ts (< 350 lines | AEG-042, AEG-043-P, AEG-047)
import { useCallback, useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { authFetch } from '../../../utils/authFetch';
import { resolveSocketUrl } from '../../../config/socketConfig';
import {
  getActiveSocketAuthToken,
  subscribeSocketAuthToken,
} from '../../../services/socketAuthSync';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';
import {
  buildFleetRolePatchUrl,
  FLEET_ROLES_API_BASE,
  FLEET_ROLES_PRESETS_API_BASE,
  FLEET_SOCKET_EVENTS,
  FLEET_SOCKET_PATH,
} from './fleetRoles.constants';
import { isFeatureSwitchDisabled, sortFleetSimRoles, upsertSimRoleInList } from './fleetRoles.fp';
import type {
  CreateFleetRolePresetPayload,
  FleetRolePatchPayload,
  FleetRolesResponseData,
  FleetSimRoleDTO,
  NinaCampaignFeature,
  WhatsAppFleetRolePresetDTO,
} from './fleetRoles.types';

export interface UseFleetRolesResult {
  readonly sims: FleetSimRoleDTO[];
  readonly presets: WhatsAppFleetRolePresetDTO[];
  readonly loading: boolean;
  readonly mutating: boolean;
  readonly connected: boolean;
  readonly error: string | null;
  readonly statusMessage: string | null;
  readonly clearFeedback: () => void;
  readonly refresh: () => Promise<void>;
  readonly updateSimRole: (phoneDigits: string, patch: FleetRolePatchPayload) => Promise<boolean>;
  readonly toggleFeature: (sim: FleetSimRoleDTO, feature: NinaCampaignFeature) => Promise<boolean>;
  readonly applyPreset: (phoneDigits: string, presetId: string) => Promise<boolean>;
  readonly createPreset: (payload: CreateFleetRolePresetPayload) => Promise<boolean>;
  readonly deletePreset: (presetId: string) => Promise<boolean>;
}

interface ApiEnvelope<T> {
  readonly success?: boolean;
  readonly data?: T;
  readonly error?: string;
  readonly message?: string;
}

function extractPresetsPayload(
  payload:
    | WhatsAppFleetRolePresetDTO[]
    | { readonly presets?: WhatsAppFleetRolePresetDTO[] }
    | null
    | undefined
): WhatsAppFleetRolePresetDTO[] | null {
  if (!payload) return null;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.presets)) return payload.presets;
  return null;
}

export function useFleetRoles(): UseFleetRolesResult {
  const [sims, setSims] = useState<FleetSimRoleDTO[]>([]);
  const [presets, setPresets] = useState<WhatsAppFleetRolePresetDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const clearFeedback = useCallback(() => {
    setError(null);
    setStatusMessage(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await authFetch(FLEET_ROLES_API_BASE);
      const json = (await res
        .json()
        .catch(() => null)) as ApiEnvelope<FleetRolesResponseData> | null;
      if (!res.ok || json?.success === false) {
        throw new Error(json?.message || json?.error || `HTTP ${res.status}`);
      }
      const nextSims = Array.isArray(json?.data?.sims) ? sortFleetSimRoles(json.data.sims) : [];
      const nextPresets = Array.isArray(json?.data?.presets) ? json.data.presets : [];
      setSims(nextSims);
      setPresets(nextPresets);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load fleet roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const token = getActiveSocketAuthToken();
    const socket: Socket = io(resolveSocketUrl(), {
      path: FLEET_SOCKET_PATH,
      withCredentials: true,
      transports: ['websocket', 'polling'],
      ...(token ? { auth: { token } } : {}),
    });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on(
      FLEET_SOCKET_EVENTS.ROLES_UPDATE,
      (
        payload:
          | FleetSimRoleDTO
          | { readonly sim?: FleetSimRoleDTO; readonly sims?: FleetSimRoleDTO[] }
          | null
          | undefined
      ) => {
        if (!payload) return;
        if ('sims' in payload && Array.isArray(payload.sims)) {
          setSims(sortFleetSimRoles(payload.sims));
          return;
        }
        const single = 'sim' in payload && payload.sim ? payload.sim : (payload as FleetSimRoleDTO);
        if (single && typeof single.phoneDigits === 'string' && single.phoneDigits.length > 0) {
          setSims(prev => upsertSimRoleInList(prev, single));
        }
      }
    );

    socket.on(
      FLEET_SOCKET_EVENTS.PRESETS_UPDATE,
      (
        payload:
          | WhatsAppFleetRolePresetDTO[]
          | { readonly presets?: WhatsAppFleetRolePresetDTO[] }
          | null
          | undefined
      ) => {
        const next = extractPresetsPayload(payload);
        if (next) {
          setPresets(next);
        }
      }
    );

    const unsubscribeAuth = subscribeSocketAuthToken(nextToken => {
      socket.auth = nextToken ? { token: nextToken } : {};
      socket.disconnect();
      socket.connect?.();
    });

    return () => {
      unsubscribeAuth();
      socket.disconnect();
    };
  }, [refresh]);

  const updateSimRole = useCallback(
    async (phoneDigits: string, patch: FleetRolePatchPayload): Promise<boolean> => {
      setMutating(true);
      setError(null);
      setStatusMessage(null);
      try {
        const res = await authFetch(buildFleetRolePatchUrl(phoneDigits), {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        const json = (await res.json().catch(() => null)) as ApiEnvelope<FleetSimRoleDTO> | null;
        if (!res.ok || json?.success === false) {
          throw new Error(json?.message || json?.error || `HTTP ${res.status}`);
        }
        if (json?.data && typeof json.data.phoneDigits === 'string' && json.data.phoneDigits) {
          const updated = json.data;
          setSims(prev => upsertSimRoleInList(prev, updated));
        } else {
          await refresh();
        }
        setStatusMessage(`Updated ${maskPhoneDigitsForDisplay(phoneDigits)} role permissions.`);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update SIM role');
        return false;
      } finally {
        setMutating(false);
      }
    },
    [refresh]
  );

  const toggleFeature = useCallback(
    async (sim: FleetSimRoleDTO, feature: NinaCampaignFeature): Promise<boolean> => {
      const check = isFeatureSwitchDisabled(sim, feature);
      if (check.disabled) {
        setError(check.reason ?? 'Feature switch is locked');
        return false;
      }
      return updateSimRole(sim.phoneDigits, {
        features: { [feature]: !sim.features[feature] },
      });
    },
    [updateSimRole]
  );

  const applyPreset = useCallback(
    async (phoneDigits: string, presetId: string): Promise<boolean> => {
      if (!presetId) return false;
      return updateSimRole(phoneDigits, { presetId });
    },
    [updateSimRole]
  );

  const createPreset = useCallback(
    async (payload: CreateFleetRolePresetPayload): Promise<boolean> => {
      setMutating(true);
      setError(null);
      setStatusMessage(null);
      try {
        const res = await authFetch(FLEET_ROLES_PRESETS_API_BASE, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const json = (await res.json().catch(() => null)) as ApiEnvelope<
          WhatsAppFleetRolePresetDTO | { readonly preset?: WhatsAppFleetRolePresetDTO }
        > | null;
        if (!res.ok || json?.success === false) {
          throw new Error(json?.message || json?.error || `HTTP ${res.status}`);
        }
        await refresh();
        setStatusMessage(`Created role preset "${payload.name}".`);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create role preset');
        return false;
      } finally {
        setMutating(false);
      }
    },
    [refresh]
  );

  const deletePreset = useCallback(async (presetId: string): Promise<boolean> => {
    setMutating(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await authFetch(
        `${FLEET_ROLES_PRESETS_API_BASE}/${encodeURIComponent(presetId)}`,
        { method: 'DELETE' }
      );
      const json = (await res.json().catch(() => null)) as ApiEnvelope<unknown> | null;
      if (!res.ok || json?.success === false) {
        throw new Error(json?.message || json?.error || `HTTP ${res.status}`);
      }
      setPresets(prev => prev.filter(p => p.id !== presetId));
      setStatusMessage('Deleted custom role preset.');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete role preset');
      return false;
    } finally {
      setMutating(false);
    }
  }, []);

  return {
    sims,
    presets,
    loading,
    mutating,
    connected,
    error,
    statusMessage,
    clearFeedback,
    refresh,
    updateSimRole,
    toggleFeature,
    applyPreset,
    createPreset,
    deletePreset,
  };
}
