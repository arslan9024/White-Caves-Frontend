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
        pool.map((acc, idx) => ({
          id: acc.id || `sim-${idx}`,
          label: acc.displayName || (idx === 0 ? 'AI Linda (Primary)' : `Hunter SIM ${idx}`),
          phone: acc.phoneNumber || '—',
          role: acc.role || (idx === 0 ? 'Primary Master' : DEFAULT_HUNTER_ROLE),
          status: mapPoolStatus(acc),
          cooldownRemainingSeconds: acc.cooldownRemainingSeconds ?? 0,
          microBreakActive: Boolean(acc.microBreakActive),
          nextSendEtaSeconds: acc.nextSendEtaSeconds ?? 0,
        }))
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
      if (!acc.phone || acc.phone === '—') return;
      setReconnectingId(acc.id);
      setErrorMsg(null);
      try {
        const res = await authFetch(FLEET_API_ENDPOINTS.connectOne(acc.phone), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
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
        if (json.data?.mode === 'FALLBACK_PAIRING' || json.data?.orphanedDeviceWarning) {
          setErrorMsg(
            json.data.orphanedDeviceWarning ||
              'Session desynced — please use Pair Now (QR / Pairing Code).'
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
      const res = await authFetch(FLEET_API_ENDPOINTS.CONNECT_ALL, {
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
    (input: { editingId: string | null; label: string; phone: string; role: string }) => {
      const trimmedLabel = input.label.trim();
      const trimmedPhone = input.phone.trim();
      if (!trimmedLabel || !trimmedPhone) return false;
      const resolvedRole = input.role.trim() || DEFAULT_HUNTER_ROLE;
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
    [customHunters]
  );

  const deleteHunter = useCallback(
    (id: string) => {
      const next = customHunters.filter(h => h.id !== id);
      setCustomHunters(next);
      saveCustomHunters(next);
    },
    [customHunters]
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
