// src/pages/serverStatus/whatsappFleet/FleetCommandHeader.tsx
import React, { useState } from 'react';
import { Activity, Plus, RefreshCw, ShieldAlert, Wifi, WifiOff } from 'lucide-react';
import type { FleetSnapshotDTO } from './whatsappFleet.types';
import { computeFleetSummaryStats, type FleetFilterPill } from './fleetLifecycle.fp';

const FILTER_PILLS: readonly { id: FleetFilterPill; label: string }[] = [
  { id: 'ALL', label: 'ALL' },
  { id: 'READY', label: 'READY' },
  { id: 'NEEDS_PAIRING', label: 'NEEDS_PAIRING' },
  { id: 'COOLDOWN', label: 'COOLDOWN' },
];

interface FleetCommandHeaderProps {
  snapshot: FleetSnapshotDTO | null;
  connected: boolean;
  mutating: boolean;
  activeFilter?: FleetFilterPill;
  onFilterChange?: (filter: FleetFilterPill) => void;
  onRefresh: () => void;
  onRecoverMaster: () => void;
  onAddSim: (phoneNumber: string, label?: string) => Promise<void>;
}

export const FleetCommandHeader: React.FC<FleetCommandHeaderProps> = ({
  snapshot,
  connected,
  mutating,
  activeFilter = 'ALL',
  onFilterChange,
  onRefresh,
  onRecoverMaster,
  onAddSim,
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [phone, setPhone] = useState('');
  const [label, setLabel] = useState('');
  const stats = computeFleetSummaryStats(snapshot?.sims ?? []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    await onAddSim(phone.trim(), label.trim() || undefined);
    setPhone('');
    setLabel('');
    setShowAdd(false);
  };

  const boot = snapshot?.bootQueue;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Activity className="h-5 w-5 text-emerald-400" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-mono text-sm font-bold tracking-wider text-slate-900 dark:text-white uppercase">
                WhatsApp Fleet Command
              </h2>
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-xs text-cyan-700 dark:text-cyan-300">
                seq:{snapshot?.seq ?? 0}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-xs ${
                  connected
                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
                }`}
              >
                {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {connected ? 'LIVE SYNC' : 'DISCONNECTED'}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs text-slate-400">
              {snapshot
                ? `${stats.readyCount}/${snapshot.totalSims} READY · ${stats.pairingCount} PAIRING · ${stats.cooldownCount} COOLDOWN · ${stats.offlineCount} OFFLINE`
                : 'Awaiting canonical snapshot from :5000...'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {boot?.active && (
            <span className="rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 font-mono text-xs text-amber-700 dark:text-amber-300">
              BOOT QUEUE {boot.completed}/{boot.total}
            </span>
          )}
          <button
            type="button"
            disabled={mutating}
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${mutating ? 'animate-spin' : ''}`} />
            SYNC
          </button>
          <button
            type="button"
            disabled={mutating}
            onClick={() => setShowAdd(v => !v)}
            className="inline-flex items-center gap-1.5 rounded border border-cyan-300 dark:border-cyan-700 bg-cyan-50 dark:bg-cyan-950/60 px-3 py-1.5 font-mono text-xs text-cyan-700 dark:text-cyan-200 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            ADD SIM
          </button>
          <button
            type="button"
            disabled={mutating}
            onClick={onRecoverMaster}
            className="inline-flex items-center gap-1.5 rounded border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/70 px-3 py-1.5 font-mono text-xs font-semibold text-red-700 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/70 disabled:opacity-50"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            RECOVER MASTER
          </button>
        </div>
      </div>

      {onFilterChange && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200 dark:border-slate-800 pt-3">
          {FILTER_PILLS.map(pill => {
            const isSelected = activeFilter === pill.id;
            const count =
              pill.id === 'ALL'
                ? (snapshot?.totalSims ?? 0)
                : pill.id === 'READY'
                  ? stats.readyCount
                  : pill.id === 'NEEDS_PAIRING'
                    ? stats.needsPairingCount
                    : stats.cooldownCount;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onFilterChange(pill.id)}
                className={`rounded px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {pill.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 dark:border-slate-800 pt-3"
        >
          <input
            type="text"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+971501234567"
            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
          />
          <input
            type="text"
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Label (optional)"
            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={mutating || !phone.trim()}
            className="rounded bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            REGISTER
          </button>
        </form>
      )}
    </div>
  );
};
