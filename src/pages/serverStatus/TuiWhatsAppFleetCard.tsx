// src/pages/serverStatus/TuiWhatsAppFleetCard.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Smartphone, PlugZap, Plus, X, Check } from 'lucide-react';
import { TuiWhatsAppAccountItem } from './TuiWhatsAppAccountItem';
import { TuiWhatsAppPairingModal } from './TuiWhatsAppPairingModal';
import { TuiFleetReconcileCard } from './TuiFleetReconcileCard';
import { authFetch } from '../../utils/authFetch';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import {
  loadCustomHunters,
  mapPoolStatus,
  saveCustomHunters,
  type PoolAccountDto,
  type WhatsAppFleetAccount,
} from './tuiCampaigns.fp';

interface TuiWhatsAppFleetCardProps {
  snapshot: AegisHealthSnapshot | null;
  isConfidential: boolean;
  executing: boolean;
  onExecuteCommand: (command: string) => void;
}

export const TuiWhatsAppFleetCard: React.FC<TuiWhatsAppFleetCardProps> = React.memo(
  ({ snapshot, isConfidential, executing, onExecuteCommand }) => {
    const [poolAccounts, setPoolAccounts] = useState<WhatsAppFleetAccount[]>([]);
    const [customHunters, setCustomHunters] = useState<WhatsAppFleetAccount[]>(() =>
      loadCustomHunters()
    );
    const [filter, setFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
    const [loading, setLoading] = useState(false);
    const [reconnectingId, setReconnectingId] = useState<string | null>(null);
    const [reconnectingAll, setReconnectingAll] = useState(false);
    const [pairingAccount, setPairingAccount] = useState<WhatsAppFleetAccount | null>(null);
    const [lastChecked, setLastChecked] = useState<string>('—');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Hunter CRUD form state
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formLabel, setFormLabel] = useState('');
    const [formPhone, setFormPhone] = useState('');
    const [formRole, setFormRole] = useState('Hunter Outreach');

    const refreshFleet = useCallback(async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await authFetch('/api/linda/pool/accounts');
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
            role: acc.role || (idx === 0 ? 'Primary Master' : 'Hunter Outreach'),
            status: mapPoolStatus(acc),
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
    }, [refreshFleet]);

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
          const res = await authFetch(`/api/linda/pool/${encodeURIComponent(acc.phone)}/connect`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          });
          if (!res.ok) throw new Error(`Reconnect failed (HTTP ${res.status})`);
          await refreshFleet();
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Reconnect failed');
        } finally {
          setReconnectingId(null);
        }
      },
      [refreshFleet]
    );

    const handleReconnectAll = useCallback(async () => {
      setReconnectingAll(true);
      setErrorMsg(null);
      try {
        const res = await authFetch('/api/linda/pool/connect-all', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        if (!res.ok) throw new Error(`Connect-all failed (HTTP ${res.status})`);
        await refreshFleet();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Connect-all failed');
      } finally {
        setReconnectingAll(false);
      }
    }, [refreshFleet]);

    const handleSaveHunter = useCallback(
      (e: React.FormEvent) => {
        e.preventDefault();
        if (!formLabel.trim() || !formPhone.trim()) return;
        let next: WhatsAppFleetAccount[];
        if (editingId) {
          next = customHunters.map(h =>
            h.id === editingId
              ? {
                  ...h,
                  label: formLabel.trim(),
                  phone: formPhone.trim(),
                  role: formRole.trim() || 'Hunter Outreach',
                }
              : h
          );
        } else {
          const newHunter: WhatsAppFleetAccount = {
            id: `custom-hunter-${Date.now()}`,
            label: formLabel.trim(),
            phone: formPhone.trim(),
            role: formRole.trim() || 'Hunter Outreach',
            status: 'OFFLINE',
            isCustom: true,
          };
          next = [...customHunters, newHunter];
        }
        setCustomHunters(next);
        saveCustomHunters(next);
        setShowAddForm(false);
        setEditingId(null);
        setFormLabel('');
        setFormPhone('');
        setFormRole('Hunter Outreach');
      },
      [customHunters, editingId, formLabel, formPhone, formRole]
    );

    const handleDeleteHunter = useCallback(
      (id: string) => {
        const next = customHunters.filter(h => h.id !== id);
        setCustomHunters(next);
        saveCustomHunters(next);
      },
      [customHunters]
    );

    const onlineCount = allAccounts.filter(a => a.status === 'ONLINE').length;
    const totalCount = allAccounts.length || snapshot?.linda?.totalSims || 0;
    const hasOffline = allAccounts.some(a => a.status !== 'ONLINE');

    return (
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold">
            <Smartphone className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <span>WHATSAPP FLEET LIVE STATUS</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400">
              {onlineCount}/{totalCount} ONLINE
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Checked: {lastChecked}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormLabel('');
                setFormPhone('');
                setFormRole('Hunter Outreach');
                setShowAddForm(v => !v);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-emerald-500"
            >
              <Plus className="w-3 h-3 text-emerald-500" />
              <span>Add Hunter</span>
            </button>
            {hasOffline && (
              <button
                type="button"
                disabled={reconnectingAll || loading}
                onClick={() => void handleReconnectAll()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-[#E31E24]/40 bg-[#E31E24]/10 text-[#E31E24] hover:bg-[#E31E24]/20 disabled:opacity-45"
              >
                <PlugZap className={`w-3 h-3 ${reconnectingAll ? 'animate-pulse' : ''}`} />
                <span>{reconnectingAll ? 'Reconnecting...' : 'Reconnect All'}</span>
              </button>
            )}
            <button
              type="button"
              disabled={loading || executing}
              onClick={() => {
                void refreshFleet();
                if (isConfidential) onExecuteCommand('linda status');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-[#E31E24] disabled:opacity-45"
            >
              <RefreshCw className={`w-3 h-3 text-emerald-500 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-1.5">
          {(['ALL', 'ONLINE', 'OFFLINE'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                filter === f
                  ? 'border-[#E31E24] bg-[#E31E24]/10 text-[#E31E24]'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSaveHunter}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          >
            <input
              type="text"
              placeholder="Hunter Label (e.g. Hunter SIM 10)"
              value={formLabel}
              onChange={e => setFormLabel(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
              required
            />
            <input
              type="text"
              placeholder="Phone (+9715...)"
              value={formPhone}
              onChange={e => setFormPhone(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
              required
            />
            <input
              type="text"
              placeholder="Role (e.g. DH2 Outreach)"
              value={formRole}
              onChange={e => setFormRole(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
            />
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 text-white text-xs font-mono hover:bg-emerald-700"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{editingId ? 'Update' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-mono"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        {errorMsg && (
          <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {filteredAccounts.map(acc => (
            <TuiWhatsAppAccountItem
              key={acc.id}
              acc={acc}
              isReconnecting={reconnectingId === acc.id}
              reconnectingAll={reconnectingAll}
              onReconnect={item => void handleReconnectOne(item)}
              onPair={item => setPairingAccount(item)}
              onEdit={item => {
                setEditingId(item.id);
                setFormLabel(item.label);
                setFormPhone(item.phone);
                setFormRole(item.role);
                setShowAddForm(true);
              }}
              onDelete={handleDeleteHunter}
            />
          ))}
        </div>

        <TuiFleetReconcileCard />

        <TuiWhatsAppPairingModal
          account={pairingAccount}
          onClose={() => setPairingAccount(null)}
          onPaired={() => void refreshFleet()}
        />
      </section>
    );
  }
);
