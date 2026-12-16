// src/pages/serverStatus/PrimaryMasterAccountCard.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, RefreshCw, ShieldCheck, ShieldAlert, X } from 'lucide-react';

interface FleetSimHealthItem {
  simId: string;
  role?: string;
  tier?: string;
  status: string;
  uptimeSeconds?: number;
  lastBackupAgeSeconds?: number | null;
  pairingCode?: string | null;
}

interface FleetHealthResponse {
  success?: boolean;
  data?: {
    sims?: FleetSimHealthItem[];
    entries?: FleetSimHealthItem[];
    timestamp?: string;
  };
}

interface RecoverMasterResponse {
  success?: boolean;
  data?: {
    simId?: string;
    status?: string;
    pairingCode?: string | null;
  };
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
  const [pairingSim, setPairingSim] = useState<FleetSimHealthItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/whatsapp/fleet/health');
      if (!res.ok) return;
      const json = (await res.json()) as FleetHealthResponse;
      const list = json.data?.sims ?? json.data?.entries ?? [];
      setSims(list);
      const needsPairing = list.find(
        s => s.status === 'NEEDS_PAIRING' || s.status === 'AUTH_EXPIRED'
      );
      if (needsPairing) {
        setPairingSim(needsPairing);
        setDrawerOpen(true);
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

  const handleRecoverMaster = useCallback(async () => {
    setRecovering(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/whatsapp/fleet/master/recover', { method: 'POST' });
      const json = (await res.json()) as RecoverMasterResponse;
      if (!res.ok || !json.success) {
        setErrorMsg('Master recovery failed');
        return;
      }
      if (json.data?.status === 'NEEDS_PAIRING' || json.data?.pairingCode) {
        setPairingSim({
          simId: json.data.simId ?? 'MASTER',
          status: json.data.status ?? 'NEEDS_PAIRING',
          pairingCode: json.data.pairingCode ?? null,
        });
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
              · Snapshot Age: {formatDuration(master?.lastBackupAgeSeconds)}
            </p>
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
                Pairing Required ({pairingSim.simId} — {pairingSim.status})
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
          <p className="mt-1.5 text-xs text-slate-300">
            8-Digit Pairing Code:{' '}
            <span className="font-mono text-sm font-bold tracking-widest text-amber-200">
              {pairingSim.pairingCode ?? 'AWAITING-CODE'}
            </span>
          </p>
        </div>
      )}
    </div>
  );
});
