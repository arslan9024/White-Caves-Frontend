// src/pages/serverStatus/useWhatsAppFleet.ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authFetch } from '../../utils/authFetch';
import {
  loadCustomHunters,
  mapPoolStatus,
  saveCustomHunters,
  type PoolAccountDto,
  type WhatsAppFleetAccount,
} from './tuiCampaigns.fp';
import {
  DEFAULT_HUNTER_ROLE,
  FLEET_API_ENDPOINTS,
  POST_RECONNECT_POLL_DELAYS_MS,
  type FleetFilter,
} from './whatsappFleet.constants';
import { toCanonicalPhoneDigits } from './primaryMasterCard.fp';
import { MASTER_PHONE_DIGITS } from './pairingModalHelpers.fp';

export function useWhatsAppFleet() {
  const [poolAccounts, setPoolAccounts] = useState<WhatsAppFleetAccount[]>([]);
  const [customHunters, setCustomHunters] = useState<WhatsAppFleetAccount[]>(() =>
    loadCustomHunters()
  );
  const [filter, setFilter] = useState<FleetFilter>('ALL');
  const [loading, setLoading] = useState(false);
  const [reconnectingId, setReconnectingId] = useState<string | null>(null);
  const [reconnectingAll, setReconnectingAll] = useState(false);
  const [lastChecked, setLastChecked] = useState<string>('—');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pollTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearPollTimers = useCallback(() => {
    pollTimersRef.current.forEach(timer => clearTimeout(timer));
    pollTimersRef.current = [];
  }, []);

  const refreshFleet = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await authFetch(FLEET_API_ENDPOINTS.ACCOUNTS);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        success?: boolean;
        data?: { accounts?: PoolAccountDto[] };
      };
      const pool = json?.data?.accounts ?? [];
      setPoolAccounts(
        pool.map((acc, idx) => {
          const accWithDigits = acc as PoolAccountDto & { phoneDigits?: string };
          const resolvedPhoneDigits = toCanonicalPhoneDigits(
            accWithDigits.phoneDigits || acc.id || acc.phoneNumber || '',
            idx === 0
          );
          const isMaster = idx === 0 || resolvedPhoneDigits === MASTER_PHONE_DIGITS;
          return {
            id: resolvedPhoneDigits || acc.id || `unassigned-${idx}`,
            label: acc.displayName || (isMaster ? 'AI Linda (Primary)' : `Hunter SIM ${idx}`),
            phone: acc.phoneNumber || '—',
            role: acc.role || (isMaster ? 'Primary Master' : DEFAULT_HUNTER_ROLE),
            status: mapPoolStatus(acc),
            cooldownRemainingSeconds: acc.cooldownRemainingSeconds ?? 0,
            microBreakActive: Boolean(acc.microBreakActive),
            nextSendEtaSeconds: acc.nextSendEtaSeconds ?? 0,
          };
        })
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load fleet');
    } finally {
      setLastChecked(new Date().toLocaleTimeString());
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshFleet();
    return () => clearPollTimers();
  }, [refreshFleet, clearPollTimers]);

  const schedulePostReconnectPolls = useCallback(() => {
    clearPollTimers();
    pollTimersRef.current = POST_RECONNECT_POLL_DELAYS_MS.map(delay =>
      setTimeout(() => {
        void refreshFleet();
      }, delay)
    );
  }, [clearPollTimers, refreshFleet]);

  const allAccounts = useMemo(
    () => [...poolAccounts, ...customHunters],
    [poolAccounts, customHunters]
  );

  const filteredAccounts = useMemo(() => {
    if (filter === 'ONLINE') return allAccounts.filter(a => a.status === 'ONLINE');
    if (filter === 'OFFLINE') return allAccounts.filter(a => a.status !== 'ONLINE');
    return allAccounts;
  }, [allAccounts, filter]);

  const handleReconnectOne = useCallback(
    async (acc: WhatsAppFleetAccount) => {
      if (!acc.id) return;
      setReconnectingId(acc.id);
      setErrorMsg(null);
      try {
        const res = await authFetch(FLEET_API_ENDPOINTS.reconnectOne(acc.id), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ generation: 'LATEST' }),
        });
        if (!res.ok) throw new Error(`Reconnect failed (HTTP ${res.status})`);
        const json = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          error?: string;
          data?: { mode?: string; orphanedDeviceWarning?: string | null };
        };
        if (json.success === false) {
          throw new Error(json.error || 'Reconnect failed');
        }
        if (
          json.data?.mode === 'FALLBACK_PAIRING' ||
          json.data?.mode === 'NEEDS_PAIRING' ||
          json.data?.orphanedDeviceWarning
        ) {
          setErrorMsg(
            json.data.orphanedDeviceWarning ||
              'Saved vault session could not be restored — please use Pair Now (QR / Pairing Code).'
          );
        }
        await refreshFleet();
        schedulePostReconnectPolls();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Reconnect failed');
      } finally {
        setReconnectingId(null);
      }
    },
    [refreshFleet, schedulePostReconnectPolls]
  );

  const handleReconnectAll = useCallback(async () => {
    setReconnectingAll(true);
    setErrorMsg(null);
    try {
      const res = await authFetch(FLEET_API_ENDPOINTS.RECONNECT_ALL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error(`Connect-all failed (HTTP ${res.status})`);
      await refreshFleet();
      schedulePostReconnectPolls();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Connect-all failed');
    } finally {
      setReconnectingAll(false);
    }
  }, [refreshFleet, schedulePostReconnectPolls]);

  const saveHunter = useCallback(
    async (input: { editingId: string | null; label: string; phone: string; role: string }) => {
      const trimmedLabel = input.label.trim();
      const trimmedPhone = input.phone.trim();
      if (!trimmedLabel || !trimmedPhone) return false;
      const resolvedRole = input.role.trim() || DEFAULT_HUNTER_ROLE;
      setErrorMsg(null);
      try {
        if (input.editingId && !input.editingId.startsWith('custom-hunter-')) {
          const res = await authFetch(FLEET_API_ENDPOINTS.updateSim(input.editingId), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              label: trimmedLabel,
              phoneNumber: trimmedPhone,
              role: resolvedRole,
            }),
          });
          if (!res.ok) throw new Error(`Failed to update SIM (HTTP ${res.status})`);
          await refreshFleet();
          return true;
        }
        if (!input.editingId) {
          const res = await authFetch(FLEET_API_ENDPOINTS.SIMS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              phoneNumber: trimmedPhone,
              label: trimmedLabel,
              role: 'hunter',
            }),
          });
          if (!res.ok) throw new Error(`Failed to add SIM (HTTP ${res.status})`);
          await refreshFleet();
          return true;
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to sync SIM with backend');
      }
      const next = input.editingId
        ? customHunters.map(h =>
            h.id === input.editingId
              ? { ...h, label: trimmedLabel, phone: trimmedPhone, role: resolvedRole }
              : h
          )
        : [
            ...customHunters,
            {
              id: `custom-hunter-${Date.now()}`,
              label: trimmedLabel,
              phone: trimmedPhone,
              role: resolvedRole,
              status: 'OFFLINE' as const,
              isCustom: true,
            },
          ];
      setCustomHunters(next);
      saveCustomHunters(next);
      return true;
    },
    [customHunters, refreshFleet]
  );

  const deleteHunter = useCallback(
    async (id: string) => {
      setErrorMsg(null);
      if (!id.startsWith('custom-hunter-')) {
        try {
          const res = await authFetch(FLEET_API_ENDPOINTS.deleteSim(id), {
            method: 'DELETE',
          });
          if (!res.ok) throw new Error(`Failed to delete SIM (HTTP ${res.status})`);
          await refreshFleet();
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to delete SIM');
        }
      }
      const next = customHunters.filter(h => h.id !== id);
      setCustomHunters(next);
      saveCustomHunters(next);
    },
    [customHunters, refreshFleet]
  );

  return {
    allAccounts,
    filteredAccounts,
    filter,
    setFilter,
    loading,
    reconnectingId,
    reconnectingAll,
    lastChecked,
    errorMsg,
    refreshFleet,
    handleReconnectOne,
    handleReconnectAll,
    saveHunter,
    deleteHunter,
  };
}
