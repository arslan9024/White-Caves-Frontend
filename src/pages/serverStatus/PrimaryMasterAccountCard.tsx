// src/pages/serverStatus/PrimaryMasterAccountCard.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { ReLinkMasterBanner } from './ReLinkMasterBanner';
import { FleetDispatchStatusBadge } from './whatsappFleet/FleetDispatchStatusBadge';
import { Copy, KeyRound, Plus, RefreshCw, ShieldAlert, ShieldCheck, Trash2, X } from 'lucide-react';
import { FleetRecoveryErrorBanner } from '../../features/whatsapp/components/FleetRecoveryErrorBanner';
import { PairingCooldownBadge } from '../../features/whatsapp/components/PairingCooldownBadge';
import { useFleetRecoveryDiagnostics } from '../../features/whatsapp/hooks/useFleetRecoveryDiagnostics';
import { usePairingCooldownTimer } from '../../features/whatsapp/hooks/usePairingCooldownTimer';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import {
  computeCooldownUntilMs,
  formatDuration,
  getRemainingCooldownSec,
  getScheduleBadgeMeta,
  maskSimId,
  type FleetHealthResponse,
  type FleetSimHealthItem,
  type MasterScheduleSnapshot,
  type RecoverMasterResponse,
} from './primaryMasterCard.fp';

export const PrimaryMasterAccountCard: React.FC = React.memo(() => {
  const [sims, setSims] = useState<FleetSimHealthItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pairingSim, setPairingSim] = useState<FleetSimHealthItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState('');
  const [linkingMaster, setLinkingMaster] = useState(false);
  const [cooldownUntilMs, setCooldownUntilMs] = useState(0);
  const [, setCooldownTick] = useState(0);

  useEffect(() => {
    if (!cooldownUntilMs || cooldownUntilMs <= Date.now()) return;
    const timer = window.setInterval(() => {
      setCooldownTick(t => t + 1);
      if (Date.now() >= cooldownUntilMs) setCooldownUntilMs(0);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntilMs]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [canRecoverMaster, setCanRecoverMaster] = useState(true);
  const [reviewGuardReason, setReviewGuardReason] = useState<string | null>(null);
  const [masterPairingCode, setMasterPairingCode] = useState<string | null>(null);
  const [masterSchedule, setMasterSchedule] = useState<MasterScheduleSnapshot | null>(null);
  const { error: diagnosticError, dismissError: dismissDiagnosticError } =
    useFleetRecoveryDiagnostics();
  const {
    remainingSeconds: socketCooldownSec,
    reason: cooldownReason,
    maskedSimId: cooldownSimId,
  } = usePairingCooldownTimer();

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    try {
      const json = await executeApiFetch<FleetHealthResponse>({
        url: '/api/whatsapp/fleet/health',
        method: 'GET',
      });
      const list = json.data?.sims ?? json.data?.entries ?? [];
      setSims(list);
      if (list.some(s => (s.role === 'MASTER' || s.simId === 'sim-0') && s.status === 'READY')) {
        setErrorMsg(null);
        dismissDiagnosticError();
      }
      const retryUntil = (json.data?.pairingState as { retryAfterUntil?: number } | undefined)
        ?.retryAfterUntil;
      if (typeof retryUntil === 'number' && retryUntil > Date.now()) setCooldownUntilMs(retryUntil);
      if (json.data?.availableActions?.canRecoverMaster !== undefined) {
        setCanRecoverMaster(Boolean(json.data.availableActions.canRecoverMaster));
      }
      setReviewGuardReason(json.data?.availableActions?.reviewGuardReason ?? null);
      setMasterSchedule(json.data?.masterSchedule ?? null);
      if (json.data?.pairingState?.masterPairingCode) {
        setMasterPairingCode(json.data.pairingState.masterPairingCode);
      }
      const needsPairing = json.data?.pairingState?.masterNeedsPairing
        ? (list.find(s => s.role === 'MASTER' || s.status === 'NEEDS_PAIRING') ?? {
            simId: 'master',
            status: 'NEEDS_PAIRING',
            pairingCode: json.data?.pairingState?.masterPairingCode ?? null,
          })
        : list.find(s => s.status === 'NEEDS_PAIRING' || s.status === 'AUTH_EXPIRED');
      if (needsPairing) {
        setPairingSim(needsPairing);
        setDrawerOpen(true);
      }
    } catch {
      // Fail-closed UI
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHealth();
  }, [fetchHealth]);

  const handleRecoverMaster = useCallback(async () => {
    if (getRemainingCooldownSec(cooldownUntilMs) > 0) return;
    setRecovering(true);
    setErrorMsg(null);
    try {
      const json = await executeApiFetch<RecoverMasterResponse>({
        url: '/api/whatsapp/fleet/master/recover',
        method: 'POST',
        body: {},
        maxRetries: 0,
      });
      if (!json.success) {
        setErrorMsg('Master recovery failed');
        return;
      }
      if (json.data?.status === 'NEEDS_PAIRING' || json.data?.pairingCode) {
        const rawSimId = json.data.simId ?? 'session-master';
        setPairingSim({
          simId: rawSimId.includes('***') ? 'session-master' : rawSimId,
          status: json.data.status ?? 'NEEDS_PAIRING',
          pairingCode: json.data.pairingCode ?? null,
        });
        setDrawerOpen(true);
      }
      await fetchHealth();
    } catch (err) {
      if ((err as { status?: number })?.status === 429) {
        setCooldownUntilMs(computeCooldownUntilMs(30));
        setErrorMsg('Rate limited — cooldown active');
        return;
      }
      setErrorMsg('Network error during Master recovery');
    } finally {
      setRecovering(false);
    }
  }, [cooldownUntilMs, fetchHealth]);

  const handleLinkMaster = useCallback(async () => {
    if (!phoneInput.trim()) return;
    setLinkingMaster(true);
    setErrorMsg(null);
    try {
      await executeApiFetch<unknown>({
        url: '/api/whatsapp/fleet/sims',
        method: 'POST',
        body: {
          phoneNumber: phoneInput.trim(),
          role: 'master',
          label: 'Primary Master',
        },
        maxRetries: 0,
      });
      setPhoneInput('');
      await fetchHealth();
    } catch {
      setErrorMsg('Network error linking Primary Master');
    } finally {
      setLinkingMaster(false);
    }
  }, [fetchHealth, phoneInput]);

  const handleRemoveSession = useCallback(
    async (simId: string) => {
      try {
        await executeApiFetch<unknown>({
          url: `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}`,
          method: 'DELETE',
          maxRetries: 0,
        });
        await fetchHealth();
      } catch {
        setErrorMsg('Failed to remove session');
      }
    },
    [fetchHealth]
  );

  const master =
    sims.find(
      s =>
        ['master', 'session-master', 'sim-0'].includes(s.simId) ||
        s.role?.toUpperCase() === 'MASTER'
    ) ?? sims[0];
  const isReady = master?.status === 'READY' || master?.status === 'ONLINE';

  useEffect(() => {
    if (!isReady) return;
    setErrorMsg(null);
    setDrawerOpen(false);
    dismissDiagnosticError();
  }, [isReady, dismissDiagnosticError]);
  const remainingCooldown = getRemainingCooldownSec(cooldownUntilMs);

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
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold tracking-wide text-white">
                Primary Master Account
              </h3>
              <FleetDispatchStatusBadge
                status={master?.status ?? (loading ? 'SYNCING' : 'UNLINKED')}
                simIdOrPhone={master?.simId}
                serverDispatchMode={master?.dispatchMode}
                nextDispatchWindowLabel={
                  master?.nextDispatchWindowLabel ?? masterSchedule?.nextTransitionAtGst
                }
                queuedCount={masterSchedule?.queuedOffHoursInboundCount ?? null}
                nextTestId="master-schedule-next"
                queuedTestId="master-schedule-queued"
              />
              {masterSchedule && (
                <span
                  data-testid="master-schedule-badge"
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${getScheduleBadgeMeta(masterSchedule.scheduleState).className}`}
                >
                  {getScheduleBadgeMeta(masterSchedule.scheduleState).label}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              SIM: {maskSimId(master?.simId)} · Uptime: {formatDuration(master?.uptimeSeconds)} ·
              Snapshot Age: {formatDuration(master?.lastBackupAgeSeconds)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRecoverMaster()}
            disabled={!canRecoverMaster || recovering || remainingCooldown > 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${recovering ? 'animate-spin' : ''}`} />
            {remainingCooldown > 0
              ? `Cooldown (${remainingCooldown}s)`
              : recovering
                ? 'Recovering...'
                : isReady
                  ? 'ONLINE / READY'
                  : 'Recover Master Now'}
          </button>
          {master && (
            <button
              type="button"
              onClick={() => void handleRemoveSession(master.simId)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
              title="Remove Session"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={phoneInput}
          onChange={e => setPhoneInput(e.target.value)}
          placeholder="+9715XXXXXXXX (E.164)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100 placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={() => void handleLinkMaster()}
          disabled={linkingMaster || !phoneInput.trim() || remainingCooldown > 0}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Link Primary Master Account
        </button>
      </div>

      {masterPairingCode && (
        <p className="mt-2 text-xs font-mono text-cyan-300">
          Master 8-Digit Pairing Code: <span className="font-bold">{masterPairingCode}</span>
        </p>
      )}
      {errorMsg && <p className="mt-2 text-xs text-red-400">{errorMsg}</p>}
      <div className="mt-2">
        <PairingCooldownBadge
          remainingSeconds={socketCooldownSec}
          reason={cooldownReason}
          maskedSimId={cooldownSimId}
        />
      </div>
      <ReLinkMasterBanner
        visible={master?.status === 'NEEDS_PAIRING' || master?.status === 'AUTH_EXPIRED'}
        onPaired={() => void fetchHealth()}
      />
      <FleetRecoveryErrorBanner
        error={diagnosticError}
        retrying={recovering}
        onRetry={() => void handleRecoverMaster()}
        onDismiss={dismissDiagnosticError}
      />

      {drawerOpen && pairingSim && (
        <div
          data-testid="inline-pairing-drawer"
          className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-300">
              <KeyRound className="h-4 w-4" />
              <span className="text-xs font-semibold">
                Pairing Required ({maskSimId(pairingSim.simId)} — {pairingSim.status})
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
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-300">
            <span>8-Digit Pairing Code:</span>
            <span className="font-mono text-sm font-bold tracking-widest text-amber-200">
              {pairingSim.pairingCode ?? 'AWAITING-CODE'}
            </span>
            {pairingSim.pairingCode && (
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(pairingSim.pairingCode ?? '');
                  setCopiedCode(true);
                }}
                className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
              >
                <Copy className="h-3 w-3" />
                {copiedCode ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
