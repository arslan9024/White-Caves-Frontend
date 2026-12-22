// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx (< 350 lines | AEG-042, AEG-043-P)
import React, { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { useWhatsAppPairing } from './useWhatsAppPairing';
import { authFetch } from '../../utils/authFetch';
import { toCanonicalSimId } from './primaryMasterCard.fp';
import {
  resolvePairingModalState,
  resolveModalFooterActions,
  isPairingStageInFlight,
  type PairingModalView,
} from '../../utils/pairingModalResolver.fp';
import { PairingOnboardingView } from '../../components/WhatsApp/pairing/PairingOnboardingView';
import { PairingRecoveryView } from '../../components/WhatsApp/pairing/PairingRecoveryView';
import { PairingHealthView } from '../../components/WhatsApp/pairing/PairingHealthView';
import { PairingModalFooter } from '../../components/WhatsApp/pairing/PairingModalFooter';

interface TuiWhatsAppPairingModalProps {
  readonly account: WhatsAppFleetAccount | null;
  readonly onClose: () => void;
  readonly onPaired?: () => void;
  readonly onSimUpdated?: (sim: WhatsAppFleetAccount) => void;
}

const getCanonicalId = (acc: WhatsAppFleetAccount): string =>
  acc.role === 'PRIMARY_MASTER' || acc.role === 'MASTER' || acc.id === '***0056'
    ? 'sim-0'
    : toCanonicalSimId(acc.id, false);

export const TuiWhatsAppPairingModal: React.FC<TuiWhatsAppPairingModalProps> = ({
  account,
  onClose,
  onPaired,
  onSimUpdated,
}) => {
  const {
    phase,
    setMode,
    activeTab,
    setActiveTab,
    code,
    qrDataUrl,
    qrCountdown,
    error,
    retryAfterSeconds,
    stage,
    stageMessage,
    progressPct,
    maskedPhone,
    retry,
    purgeCacheAndRetry,
    handleClose,
  } = useWhatsAppPairing(account, onClose, onPaired);

  const [viewOverride, setViewOverride] = useState<PairingModalView | null>(null);
  const [isActionBusy, setIsActionBusy] = useState(false);
  const [isAutoRecovering, setIsAutoRecovering] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [pingStatus, setPingStatus] = useState<string | null>(null);

  useEffect(() => {
    setViewOverride(null);
    setPingStatus(null);
    setRecoveryError(null);
    setIsAutoRecovering(false);
  }, [account?.id]);

  useEffect(() => {
    if (!account || String(account.status).toUpperCase() !== 'DISCONNECTED') return;
    let cancelled = false;
    const isMaster =
      account.role === 'PRIMARY_MASTER' || account.role === 'MASTER' || account.id === '***0056';
    const simId = getCanonicalId(account);
    const endpoint = isMaster
      ? '/api/whatsapp/fleet/master/recover'
      : `/api/whatsapp/fleet/${encodeURIComponent(simId)}/reconnect`;

    setIsAutoRecovering(true);
    setRecoveryError(null);

    void (async () => {
      try {
        const res = await authFetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        });
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          error?: string;
          message?: string;
        } | null;
        if (cancelled) return;
        if (res.ok && json?.success !== false) {
          onSimUpdated?.({ ...account, status: 'ONLINE' });
          onPaired?.();
          handleClose();
          return;
        }
        setRecoveryError(
          json?.message || json?.error || `Session recovery failed (HTTP ${res.status})`
        );
        setViewOverride('ONBOARDING');
        setMode('pair');
      } catch (err) {
        if (cancelled) return;
        setRecoveryError(err instanceof Error ? err.message : 'Session recovery failed');
        setViewOverride('ONBOARDING');
        setMode('pair');
      } finally {
        if (!cancelled) setIsAutoRecovering(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [account, handleClose, onPaired, onSimUpdated, setMode]);

  const resolvedState = account
    ? resolvePairingModalState({
        status: account.status,
        lastHeartbeatAt: account.lastHeartbeatMs ?? null,
        sessionExists:
          account.status === 'ONLINE' ||
          account.status === 'PAIRED' ||
          String(account.status).toUpperCase() === 'DISCONNECTED',
        deviceLinked: account.status === 'ONLINE',
      })
    : null;

  const activeView: PairingModalView = viewOverride ?? resolvedState?.view ?? 'ONBOARDING';
  const activeStage = stage ?? phase;
  const isCompleted = phase === 'PAIRED';
  const footerActions = resolveModalFooterActions(activeView, activeStage, isCompleted);

  const handleAbortAndClose = useCallback(async () => {
    if (!account) return;
    if (isPairingStageInFlight(activeStage)) {
      setIsActionBusy(true);
      try {
        const simId = getCanonicalId(account);
        await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/abort`, {
          method: 'POST',
        });
      } catch {
        // best-effort abort
      } finally {
        setIsActionBusy(false);
      }
    }
    handleClose();
  }, [account, activeStage, handleClose]);

  const handleRejectUnlink = useCallback(async () => {
    if (!account) return;
    setIsActionBusy(true);
    try {
      const simId = getCanonicalId(account);
      await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/reject`, {
        method: 'POST',
      });
      onSimUpdated?.({ ...account, status: 'OFFLINE' });
      onPaired?.();
      handleClose();
    } finally {
      setIsActionBusy(false);
    }
  }, [account, handleClose, onPaired, onSimUpdated]);

  const handleConfirmSync = useCallback(() => {
    if (account) {
      onSimUpdated?.({ ...account, status: 'ONLINE' });
    }
    onPaired?.();
    handleClose();
  }, [account, handleClose, onPaired, onSimUpdated]);

  const handleForceRepair = useCallback(() => {
    setViewOverride('ONBOARDING');
    setMode('pair');
    retry();
  }, [retry, setMode]);

  const handleResumeSession = useCallback(() => {
    setMode('recover');
    retry();
  }, [retry, setMode]);

  const handleSendTestPing = useCallback(async () => {
    if (!account) return;
    setIsActionBusy(true);
    try {
      const simId = getCanonicalId(account);
      const res = await authFetch(`/api/whatsapp/fleet/${encodeURIComponent(simId)}/sync-status`, {
        method: 'POST',
      });
      setPingStatus(res.ok ? 'Ping OK — Session responsive' : 'Ping failed — Check connection');
    } catch {
      setPingStatus('Ping failed — Network error');
    } finally {
      setIsActionBusy(false);
    }
  }, [account]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void handleAbortAndClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAbortAndClose]);

  if (!account) return null;

  const displayMaskedPhone = account.phone.includes('***') ? account.phone : maskedPhone;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) void handleAbortAndClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {activeView === 'ONBOARDING' && 'Pair WhatsApp Account'}
              {activeView === 'RECOVERY' && 'Recover WhatsApp Session'}
              {activeView === 'HEALTH' && 'WhatsApp Session Health'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {account.id} ({displayMaskedPhone})
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleAbortAndClose()}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {activeView === 'ONBOARDING' && (
          <PairingOnboardingView
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            phase={phase}
            code={code}
            qrDataUrl={qrDataUrl}
            qrCountdown={qrCountdown}
            error={error}
            retryAfterSeconds={retryAfterSeconds}
            stage={stage}
            stageMessage={stageMessage}
            progressPct={progressPct}
            maskedPhone={displayMaskedPhone}
            onGenerateOrRefresh={retry}
          />
        )}

        {activeView === 'RECOVERY' && (
          <PairingRecoveryView
            status={account.status}
            heartbeatAgeMs={resolvedState?.heartbeatAgeMs ?? null}
            error={recoveryError ?? error}
            isBusy={isActionBusy || isAutoRecovering || phase === 'PREPARING'}
            onResumeSession={handleResumeSession}
            onForceRepair={handleForceRepair}
          />
        )}

        {activeView === 'HEALTH' && (
          <PairingHealthView
            status={account.status}
            maskedPhone={displayMaskedPhone}
            heartbeatAgeMs={resolvedState?.heartbeatAgeMs ?? null}
            pingStatus={pingStatus}
            isBusy={isActionBusy}
            onSendTestPing={() => void handleSendTestPing()}
            onDisconnectSession={() => void handleRejectUnlink()}
            onRepairDevice={handleForceRepair}
          />
        )}

        <PairingModalFooter
          actions={footerActions}
          isBusy={isActionBusy}
          onCancelAbort={() => void handleAbortAndClose()}
          onConfirmSync={handleConfirmSync}
          onRejectUnlink={() => void handleRejectUnlink()}
          onClose={() => void handleAbortAndClose()}
        />
      </div>
    </div>
  );
};
