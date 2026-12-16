// src/pages/serverStatus/PrimaryMasterAccountCard.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import {
  KeyRound,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ArrowRightLeft,
  Copy,
  Check,
} from 'lucide-react';
import {
  buildSequentialPairingQueue,
  computePairingCooldown,
  PAIRING_CODE_TTL_SEC,
  type PairingQueueSim,
} from './sequentialPairingQueue.fp';
import { InlinePairingDrawer } from './InlinePairingDrawer';
import { deduplicateFleetSims } from './fleetDeduplicator.fp';
import {
  applyPairingCodeEvent,
  computeRateLimitLockoutUntilMs,
  formatDuration,
  maskE164Phone,
  resolveSnapshotAgeSeconds,
} from './primaryMasterCard.fp';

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
  const [rateLimitUntilMs, setRateLimitUntilMs] = useState<number>(0);
  const [copiedCode, setCopiedCode] = useState(false);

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
    const socket = io({ path: '/socket.io', transports: ['websocket', 'polling'] });
    socket.on('whatsapp:fleet:update', (payload: { sims?: FleetSimHealthItem[] }) => {
      if (Array.isArray(payload?.sims)) {
        setSims(deduplicateFleetSims(payload.sims));
      }
    });
    socket.on('whatsapp:pairing:code', (payload: { simId?: string; pairingCode?: string }) => {
      if (payload?.simId && payload?.pairingCode) {
        setSims(prev =>
          applyPairingCodeEvent(prev, payload.simId as string, payload.pairingCode as string)
        );
        setCountdownSec(PAIRING_CODE_TTL_SEC);
      }
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen || !pairingSim) return;
    const timer = setInterval(() => {
      setNowMs(Date.now());
      setCountdownSec(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [drawerOpen, pairingSim]);

  const handleGeneratePairingCode = useCallback(async () => {
    if (!pairingSim) return;
    const now = Date.now();
    if (rateLimitUntilMs > now) return;
    setRecovering(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/whatsapp/fleet/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simId: pairingSim.simId, method: 'code' }),
      });
      const json = (await res.json()) as {
        retryAfterSeconds?: number;
        data?: { pairingCode?: string; retryAfterSeconds?: number };
        message?: string;
      };
      if (res.status === 429) {
        const retrySec = json.retryAfterSeconds ?? json.data?.retryAfterSeconds ?? 60;
        setRateLimitUntilMs(computeRateLimitLockoutUntilMs(retrySec, Date.now()));
        setErrorMsg(`Rate limited. Cooldown active (${retrySec + 15}s).`);
        return;
      }
      if (json.data?.pairingCode) {
        setSims(prev => applyPairingCodeEvent(prev, pairingSim.simId, json.data!.pairingCode!));
        setCountdownSec(PAIRING_CODE_TTL_SEC);
      }
    } catch {
      setErrorMsg('Failed to generate 8-digit pairing code.');
    } finally {
      setRecovering(false);
    }
  }, [pairingSim, rateLimitUntilMs]);

  const handleCopyPairingCode = useCallback(() => {
    if (!pairingSim?.pairingCode) return;
    void navigator.clipboard?.writeText(pairingSim.pairingCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  }, [pairingSim?.pairingCode]);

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
              SIM: {master?.simId ? maskE164Phone(master.simId) : 'Unassigned'} · Uptime:{' '}
              {formatDuration(master?.uptimeSeconds)} · Snapshot Age:{' '}
              {formatDuration(resolveSnapshotAgeSeconds(master))}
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

        <div className="flex flex-wrap items-center gap-2">
          {pairingSim && (
            <button
              type="button"
              data-testid="generate-pairing-code-btn"
              onClick={() => void handleGeneratePairingCode()}
              disabled={recovering || rateLimitUntilMs > nowMs}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-500 disabled:opacity-50"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {rateLimitUntilMs > nowMs
                ? `Cooldown (${Math.ceil((rateLimitUntilMs - nowMs) / 1000)}s)`
                : 'Generate 8-Digit Pairing Code'}
            </button>
          )}
          {pairingSim?.pairingCode && (
            <button
              type="button"
              data-testid="copy-pairing-code-btn"
              onClick={handleCopyPairingCode}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              {copiedCode ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedCode ? 'Copied' : 'Copy Code'}
            </button>
          )}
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
      </div>
      {drawerOpen && pairingSim && (
        <InlinePairingDrawer
          pairingSim={pairingSim}
          queueIndex={queueIndex}
          queueLength={pairingQueue.length}
          countdownSec={countdownSec}
          lastCodeRequestMs={lastCodeRequestMs}
          nowMs={nowMs}
          onClose={() => setDrawerOpen(false)}
          onRequestNextCode={() => void handleRequestNextCode()}
        />
      )}
    </div>
  );
});
