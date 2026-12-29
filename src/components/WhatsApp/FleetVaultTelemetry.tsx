// src/components/WhatsApp/FleetVaultTelemetry.tsx (< 200 lines | AEG-042 & AEG-056)
import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { authFetch } from '../../utils/authFetch';
import { safeStorage } from '../../utils/safeStorage';
import { WHATSAPP_FLEET_API_ROUTES } from '../../features/whatsapp/whatsappFleetApi.constants';
import {
  ShieldCheck,
  ArchiveRestore,
  Camera,
  ArrowUpCircle,
  FlaskConical,
  Clock,
} from 'lucide-react';
import {
  applyProbationTransitionToSims,
  deriveSimHealthBadge,
  formatProbationRemaining,
  type ProbationTransitionEvent,
} from '../../features/whatsapp/fleetTelemetry.fp';

export interface FleetVaultSimItem {
  readonly phoneDigits: string;
  readonly maskedPhone: string;
  readonly status: 'READY' | 'PROBATION' | 'UNDER_REVIEW' | 'NEEDS_REPAIR';
  readonly healthScore: number;
  readonly probationMode: 'PROBATION_2X_STRICT' | 'STANDARD';
  readonly probationEndsAtIso: string | null;
  readonly hasVaultBackup: boolean;
  readonly sentToday?: number;
  readonly dailyLimit?: 40 | 20 | 0;
  readonly pacingMode?: 'STANDARD' | 'PROBATION_2X_STRICT' | 'UNDER_REVIEW';
  readonly consecutiveCleanSends?: number;
  readonly recoveryThreshold?: number;
  readonly nextEligibleAtMs?: number;
  readonly curfewActive?: boolean;
}

export interface FleetVaultTelemetryProps {
  readonly sims: readonly FleetVaultSimItem[];
  readonly onSnapshotNow: (phoneDigits: string) => void;
  readonly onRestoreVault: (phoneDigits: string) => void;
  readonly onPromoteFromReview: (phoneDigits: string) => void;
  readonly onDryRunPreview?: (phoneDigits: string) => void;
  readonly onReconnectSync?: () => void;
}

const TONE_CLASSES: Record<'emerald' | 'amber' | 'red' | 'slate', string> = {
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

function formatCountdown(nextEligibleAtMs: number | undefined, nowMs: number): string | null {
  if (!nextEligibleAtMs || nextEligibleAtMs <= nowMs) return null;
  const totalSec = Math.ceil((nextEligibleAtMs - nowMs) / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export const FleetVaultTelemetry: React.FC<FleetVaultTelemetryProps> = ({
  sims,
  onSnapshotNow,
  onRestoreVault,
  onPromoteFromReview,
  onDryRunPreview,
  onReconnectSync,
}) => {
  const [localSims, setLocalSims] = useState<readonly FleetVaultSimItem[]>(sims);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setLocalSims(sims);
  }, [sims]);

  useEffect(() => {
    const token = safeStorage.get('token') ?? undefined;
    const socket = io({
      path: '/socket.io',
      withCredentials: true,
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling'],
    });
    socket.on('whatsapp:probation:transition', (payload: ProbationTransitionEvent) => {
      setLocalSims(prev => applyProbationTransitionToSims(prev, payload));
    });
    socket.io.on('reconnect', () => {
      if (onReconnectSync) {
        onReconnectSync();
      } else {
        void authFetch(WHATSAPP_FLEET_API_ROUTES.HEALTH).catch(() => undefined);
      }
    });
    return () => {
      socket.disconnect();
    };
  }, [onReconnectSync]);

  useEffect(() => {
    const hasFuture = localSims.some(s => (s.nextEligibleAtMs ?? 0) > Date.now());
    if (!hasFuture) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [localSims]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-red-500" />
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
          3-Generation Vault &amp; Probation Telemetry
        </h4>
      </div>
      <div className="space-y-2">
        {localSims.map(sim => {
          const badge = deriveSimHealthBadge(sim.status, sim.healthScore, sim.hasVaultBackup);
          return (
            <div
              key={sim.phoneDigits}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium text-slate-900 dark:text-white">
                  {sim.maskedPhone}
                </span>
                <span
                  title={badge.tooltip}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${TONE_CLASSES[badge.tone]}`}
                >
                  {badge.label}
                </span>
                {sim.probationMode === 'PROBATION_2X_STRICT' && (
                  <span className="text-[11px] text-amber-600 dark:text-amber-400">
                    {formatProbationRemaining(sim.probationEndsAtIso)}
                  </span>
                )}
                {typeof sim.sentToday === 'number' && typeof sim.dailyLimit === 'number' && (
                  <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {sim.sentToday}/{sim.dailyLimit}
                  </span>
                )}
                {sim.pacingMode === 'PROBATION_2X_STRICT' &&
                  typeof sim.consecutiveCleanSends === 'number' && (
                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                      Recovery {sim.consecutiveCleanSends}/{sim.recoveryThreshold ?? 15}
                    </span>
                  )}
                {sim.curfewActive && (
                  <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                    GST Curfew (09:30–19:30)
                  </span>
                )}
                {formatCountdown(sim.nextEligibleAtMs, nowMs) && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> {formatCountdown(sim.nextEligibleAtMs, nowMs)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {onDryRunPreview && (
                  <button
                    type="button"
                    onClick={() => onDryRunPreview(sim.phoneDigits)}
                    className="inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <FlaskConical className="h-3 w-3" /> Dry-Run Preview
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSnapshotNow(sim.phoneDigits)}
                  className="inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Camera className="h-3 w-3" /> Snapshot Now
                </button>
                <button
                  type="button"
                  onClick={() => onRestoreVault(sim.phoneDigits)}
                  disabled={!sim.hasVaultBackup}
                  className="inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-800 hover:bg-slate-300 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ArchiveRestore className="h-3 w-3" /> Restore Vault
                </button>
                {sim.status === 'UNDER_REVIEW' && (
                  <button
                    type="button"
                    onClick={() => onPromoteFromReview(sim.phoneDigits)}
                    className="inline-flex items-center gap-1 rounded bg-red-500 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-600"
                  >
                    <ArrowUpCircle className="h-3 w-3" /> Promote from Under Review
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
