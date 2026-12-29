// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetSimRow.tsx
// AEGIS V6.0 | Upgraded 5-Column Fleet SIM Row (< 220 lines, AEG-042)
// ============================================================================

import React, { useState } from 'react';
import { FLEET_MASTER_PHONE_DIGITS } from '../fleet.constants';
import { formatSimDisplayLabel } from '../fleetSelectors.fp';
import {
  SIM_TIER_OPTIONS,
  SIM_TIER_STORAGE_KEY_PREFIX,
  type SimTier,
} from '../whatsappFleetApi.constants';
import { Crown, Lock, MoreHorizontal, Pencil, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { FleetSimQueueBadge } from './FleetSimQueueBadge';
import type { FleetSim, FleetSimRole } from '../types/fleet.types';

const ROLE_BADGE_STYLES: Record<FleetSimRole, string> = {
  MASTER: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300',
  CAPTAIN: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300',
  HUNTER:
    'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300',
  AGENT: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300',
};

export interface FleetSimRowProps {
  readonly sim: FleetSim;
  readonly slotIndex: number;
  readonly isPinnedMaster?: boolean;
  readonly onPair: (phoneDigits: string) => void;
  readonly onEdit: (sim: FleetSim) => void;
  readonly onSyncVault: (phoneDigits: string) => void;
  readonly onDisconnect: (phoneDigits: string) => void;
  readonly onDelete: (phoneDigits: string) => void;
}

export const FleetSimRow: React.FC<FleetSimRowProps> = ({
  sim,
  slotIndex,
  isPinnedMaster = false,
  onPair,
  onEdit,
  onSyncVault,
  onDisconnect,
  onDelete,
}) => {
  const { privacyBlur } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isQueuedOrLaunching, setIsQueuedOrLaunching] = useState(false);
  const [simTier, setSimTier] = useState<SimTier>(() => {
    try {
      const saved = localStorage.getItem(`${SIM_TIER_STORAGE_KEY_PREFIX}${sim.phoneDigits}`);
      if (saved && (SIM_TIER_OPTIONS as readonly string[]).includes(saved)) {
        return saved as SimTier;
      }
    } catch {
      // ignore storage errors
    }
    return sim.phoneDigits === FLEET_MASTER_PHONE_DIGITS ? 'PRIMARY_MASTER' : 'OUTREACH';
  });

  const handleCycleTier = () => {
    const nextIdx = (SIM_TIER_OPTIONS.indexOf(simTier) + 1) % SIM_TIER_OPTIONS.length;
    const nextTier = SIM_TIER_OPTIONS[nextIdx];
    setSimTier(nextTier);
    try {
      localStorage.setItem(`${SIM_TIER_STORAGE_KEY_PREFIX}${sim.phoneDigits}`, nextTier);
    } catch {
      // ignore storage errors
    }
  };

  const isReady = sim.status === 'READY';
  const isUnderReview = sim.status === 'UNDER_REVIEW';
  const shardCount = sim.threeWayVerified ? 3 : sim.deviceLinked ? 2 : 1;
  const rampPct = Math.min(100, Math.max(0, sim.healthScore ?? (isReady ? 85 : 0)));

  const statusLabel = isReady
    ? 'ONLINE · DISPATCHING'
    : sim.status === 'NEEDS_PAIRING'
      ? 'NEEDS PAIRING'
      : sim.status === 'UNDER_REVIEW'
        ? 'UNDER REVIEW'
        : sim.status;

  const statusClass = isReady
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300'
    : isUnderReview
      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300'
      : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300';

  return (
    <tr
      data-testid={`fleet-sim-row-${sim.phoneDigits}`}
      className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
    >
      {/* 1. SIM Identity & Role */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {isPinnedMaster && (
            <Crown className="h-4 w-4 shrink-0 text-amber-500" aria-label="Pinned Master" />
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 dark:text-white">{sim.label}</span>
              <span
                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${ROLE_BADGE_STYLES[sim.role]}`}
              >
                {sim.role}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
              <span>{formatSimDisplayLabel(sim.phoneDigits, slotIndex)} ·</span>
              <button
                type="button"
                onClick={handleCycleTier}
                title="Click to switch SIM tier (Primary Master / Secondary / Backup / Outreach)"
                className="ml-1.5 rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {simTier.replace('_', ' ')}
              </button>
              <span>{privacyBlur ? sim.maskedPhone : sim.phoneNumber}</span>
            </div>
          </div>
        </div>
      </td>

      {/* 2. Live Status & Heartbeat */}
      <td className="px-4 py-3">
        <div className="flex flex-col items-start">
          {sim.status === 'DISCONNECTED' || sim.status === 'NEEDS_PAIRING' ? (
            <button
              type="button"
              disabled={isQueuedOrLaunching}
              onClick={() => onPair(sim.phoneDigits)}
              title={
                isQueuedOrLaunching
                  ? 'SIM is currently queued or launching'
                  : 'Click to recover session or pair device'
              }
              data-testid={`fleet-sim-status-${sim.phoneDigits}`}
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                isQueuedOrLaunching
                  ? 'cursor-not-allowed opacity-60'
                  : 'cursor-pointer hover:brightness-110'
              } ${statusClass}`}
            >
              {statusLabel}
            </button>
          ) : (
            <span
              data-testid={`fleet-sim-status-${sim.phoneDigits}`}
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusClass}`}
            >
              {statusLabel}
            </span>
          )}
          <FleetSimQueueBadge
            phoneDigits={sim.phoneDigits}
            onQueueStateChange={setIsQueuedOrLaunching}
          />
        </div>
        <div className="mt-1 text-[11px] text-slate-500">
          {sim.updatedAt ? new Date(sim.updatedAt).toLocaleTimeString() : 'Just now'}
        </div>
      </td>

      {/* 3. Dispatch Ramp */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <progress
            value={rampPct}
            max={100}
            className="h-2 w-24 overflow-hidden rounded-full accent-emerald-500"
          />
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
            {rampPct}%
          </span>
        </div>
      </td>

      {/* 4. Vault Integrity */}
      <td className="px-4 py-3">
        <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <ShieldCheck
            className={`h-3.5 w-3.5 ${shardCount === 3 ? 'text-emerald-600' : 'text-amber-500'}`}
          />
          <span className="font-mono">{shardCount}/3</span>
        </div>
      </td>

      {/* 5. Context-Aware Actions */}
      <td className="relative px-4 py-3 text-right">
        <div className="inline-flex items-center justify-end gap-1.5">
          {isReady && (
            <>
              <button
                type="button"
                onClick={() => onSyncVault(sim.phoneDigits)}
                className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Sync Vault
              </button>
              <button
                type="button"
                onClick={() => onPair(sim.phoneDigits)}
                className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                Re-Pair
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(prev => !prev)}
                aria-label="More actions"
                className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </>
          )}

          {!isReady && !isUnderReview && (
            <>
              <button
                type="button"
                onClick={() => onPair(sim.phoneDigits)}
                className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
              >
                Pair Device
              </button>
              <button
                type="button"
                onClick={() => onSyncVault(sim.phoneDigits)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                <RefreshCw className="h-3 w-3" />
                Reconnect
              </button>
              <button
                type="button"
                onClick={() => onEdit(sim)}
                aria-label={`Edit ${sim.label}`}
                className="rounded-md border border-slate-300 p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(sim.phoneDigits)}
                aria-label={`Delete ${sim.label}`}
                className="rounded-md border border-red-200 p-1 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          {isUnderReview && (
            <>
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                <Lock className="h-3 w-3" />
                Locked
              </span>
              <button
                type="button"
                onClick={() => onPair(sim.phoneDigits)}
                className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Inspect
              </button>
            </>
          )}
        </div>

        {menuOpen && isReady && (
          <div className="absolute right-4 top-11 z-20 w-36 rounded-lg border border-slate-200 bg-white py-1 text-left shadow-lg dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit(sim);
              }}
              className="block w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              Edit SIM
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDisconnect(sim.phoneDigits);
              }}
              className="block w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              Disconnect
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete(sim.phoneDigits);
              }}
              className="block w-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              Delete
            </button>
          </div>
        )}
      </td>
    </tr>
  );
};
