// src/pages/serverStatus/PrimaryMasterAccountCard.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  X,
  AlertTriangle,
  ArrowRightLeft,
} from 'lucide-react';
import {
  buildSequentialPairingQueue,
  computePairingCooldown,
  formatPairingCountdown,
  PAIRING_CODE_TTL_SEC,
  type PairingQueueSim,
} from './sequentialPairingQueue.fp';
import { deduplicateFleetSims } from './fleetDeduplicator.fp';

type FleetSimHealthItem = PairingQueueSim;

interface FleetHealthResponse {
  success?: boolean;
  data?: {
    sims?: FleetSimHealthItem[];
    entries?: FleetSimHealthItem[];
    timestamp?: string;
  };
}

interface RecoverMasterResponse {
  ok?: boolean;
  success?: boolean;
  code?: string;
  message?: string;
  simId?: string;
  data?: {
    simId?: string;
    status?: string;
    pairingCode?: string | null;
  };
}

function resolveSnapshotAgeSeconds(sim?: FleetSimHealthItem): number | null {
  if (!sim) return null;
  if (typeof sim.lastBackupAgeSeconds === 'number' && sim.lastBackupAgeSeconds >= 0) {
    return sim.lastBackupAgeSeconds;
  }
  if (typeof sim.snapshotMtimeMs === 'number' && sim.snapshotMtimeMs > 0) {
    return Math.max(0, Math.floor((Date.now() - sim.snapshotMtimeMs) / 1000));
  }
  if (sim.snapshotCreatedAt !== undefined && sim.snapshotCreatedAt !== null) {
    const ts =
      typeof sim.snapshotCreatedAt === 'number'
        ? sim.snapshotCreatedAt
        : Date.parse(String(sim.snapshotCreatedAt));
    if (!Number.isNaN(ts) && ts > 0) {
      return Math.max(0, Math.floor((Date.now() - ts) / 1000));
    }
  }
  return null;
}

function formatDuration(seconds?: number | null): string {
  if (seconds === undefined || seconds === null || seconds < 0) return 'N/A';
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

export const PrimaryMasterAccountCard: React.FC = React.memo(() => {
  const [sims, setSims] = useState<FleetSimHealthItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [queueIndex, setQueueIndex] = useState(0);
  const [countdownSec, setCountdownSec] = useState(PAIRING_CODE_TTL_SEC);
  const [lastCodeRequestMs, setLastCodeRequestMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [lastRollbackAlert, setLastRollbackAlert] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pairingQueue = useMemo(() => buildSequentialPairingQueue(sims), [sims]);
  const pairingSim =
    pairingQueue[Math.min(queueIndex, Math.max(0, pairingQueue.length - 1))] ?? null;

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/whatsapp/fleet/health');
      if (!res.ok) return;
      const json = (await res.json()) as FleetHealthResponse;
      const rawList = json.data?.sims ?? json.data?.entries ?? [];
      const list = deduplicateFleetSims(rawList);
      setSims(list);
      const queue = buildSequentialPairingQueue(list);
      if (queue.length > 0) {
        setDrawerOpen(true);
        setQueueIndex(idx => (idx >= queue.length ? 0 : idx));
      } else {
        setDrawerOpen(false);
        setQueueIndex(0);
      }
      const rolledBack = list.find(
        s => s.snapshotIntegrity === 'ROLLED_BACK' || s.lastRollbackFrom
      );
      if (rolledBack) {
        setLastRollbackAlert(
          `Vault rollback on ${rolledBack.simId}${rolledBack.lastRollbackFrom ? ` (from ${rolledBack.lastRollbackFrom})` : ''}`
        );
      }
    } catch {
      // Fail-closed UI; keep previous state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHealth();
  }, [fetchHealth]);

  useEffect(() => {
    if (!drawerOpen || !pairingSim) return;
    const timer = setInterval(() => {
      setNowMs(Date.now());
      setCountdownSec(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [drawerOpen, pairingSim]);

  const handleRequestNextCode = useCallback(async () => {
    const cooldown = computePairingCooldown(lastCodeRequestMs, Date.now());
    if (cooldown.active) return;
    setLastCodeRequestMs(Date.now());
    setCountdownSec(PAIRING_CODE_TTL_SEC);
    await fetchHealth();
  }, [fetchHealth, lastCodeRequestMs]);

  const handleRecoverMaster = useCallback(async () => {
    setRecovering(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/whatsapp/fleet/master/recover', { method: 'POST' });
      const json = (await res.json()) as RecoverMasterResponse;
      if (!res.ok || (!json.success && !json.ok)) {
        const code = json.code ?? 'RECOVERY_FAILED';
        const detail = json.message ?? 'Unknown error';
        setErrorMsg(`Master recovery failed: ${code} — ${detail}`);
        if (code === 'AUTH_FAILURE' || code === 'NEEDS_PAIRING') {
          setDrawerOpen(true);
        }
        return;
      }
      if (json.data?.status === 'NEEDS_PAIRING' || json.data?.pairingCode) {
        setCountdownSec(PAIRING_CODE_TTL_SEC);
        setDrawerOpen(true);
      }
      await fetchHealth();
    } catch {
      setErrorMsg('Network error during Master recovery');
    } finally {
      setRecovering(false);
    }
  }, [fetchHealth]);

  const master =
    sims.find(s => s.role?.toUpperCase() === 'MASTER' || s.tier === 'PRIMARY_MASTER_CLOSER') ??
    sims[0];
  const isReady = master?.status === 'READY';

  return (
    <div
      data-testid="primary-master-account-card"
      className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 text-slate-100 shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {isReady ? (
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
          ) : (
            <ShieldAlert className="h-6 w-6 text-red-400" />
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold tracking-wide text-white">
                Primary Master Account
              </h3>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  isReady ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                }`}
              >
                {master?.status ?? (loading ? 'SYNCING' : 'UNKNOWN')}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              SIM: {master?.simId ?? 'Unassigned'} · Uptime: {formatDuration(master?.uptimeSeconds)}{' '}
              · Snapshot Age: {formatDuration(resolveSnapshotAgeSeconds(master))}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span
                data-testid="snapshot-integrity-badge"
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                  master?.snapshotIntegrity === 'ROLLED_BACK'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                Snapshot: {master?.snapshotIntegrity ?? 'VALID'}
              </span>
              {sims.some(s => s.failoverActive) && (
                <span
                  data-testid="failover-active-badge"
                  className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-medium text-sky-300"
                >
                  <ArrowRightLeft className="h-3 w-3" />
                  Failover Routing Active
                </span>
              )}
              {lastRollbackAlert && (
                <span
                  data-testid="vault-rollback-badge"
                  className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300"
                >
                  <AlertTriangle className="h-3 w-3" />
                  {lastRollbackAlert}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleRecoverMaster()}
          disabled={recovering}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${recovering ? 'animate-spin' : ''}`} />
          {recovering ? 'Recovering...' : 'Recover Master Now'}
        </button>
      </div>

      {errorMsg && <p className="mt-2 text-xs text-red-400">{errorMsg}</p>}

      {drawerOpen && pairingSim && (
        <div
          data-testid="inline-pairing-drawer"
          className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-300">
              <KeyRound className="h-4 w-4" />
              <span className="text-xs font-semibold">
                Pairing {Math.min(queueIndex + 1, pairingQueue.length)} of {pairingQueue.length} (
                {pairingSim.simId} — {pairingSim.status})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close pairing drawer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <p>
              8-Digit Pairing Code:{' '}
              <span className="font-mono text-sm font-bold tracking-widest text-amber-200">
                {pairingSim.pairingCode ?? 'AWAITING-CODE'}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <span
                data-testid="pairing-countdown"
                className="font-mono text-[11px] text-amber-300"
              >
                Expires {formatPairingCountdown(countdownSec)}
              </span>
              <button
                type="button"
                onClick={() => void handleRequestNextCode()}
                disabled={computePairingCooldown(lastCodeRequestMs, nowMs).active}
                className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
              >
                {computePairingCooldown(lastCodeRequestMs, nowMs).active
                  ? `Cooldown ${computePairingCooldown(lastCodeRequestMs, nowMs).remainingSec}s`
                  : 'Refresh Code'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
