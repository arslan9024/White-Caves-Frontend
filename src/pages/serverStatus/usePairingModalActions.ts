// src/pages/serverStatus/usePairingModalActions.ts (< 350 lines | AEG-042)
import { useState, useEffect, useCallback } from 'react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { authFetch } from '../../utils/authFetch';
import { isPairingStageInFlight, type PairingModalView } from '../../utils/pairingModalResolver.fp';
import { getCanonicalPairingPhoneDigits, isMasterFleetAccount } from './pairingModalHelpers.fp';

interface UsePairingModalActionsParams {
  readonly account: WhatsAppFleetAccount | null;
  readonly activeStage: string;
  readonly setMode: (mode: 'pair' | 'recover') => void;
  readonly retry: (overrideMode?: 'pair' | 'recover') => void;
  readonly handleClose: () => void;
  readonly onPaired?: () => void;
  readonly onSimUpdated?: (sim: WhatsAppFleetAccount) => void;
}

export function usePairingModalActions({
  account,
  activeStage,
  setMode,
  retry,
  handleClose,
  onPaired,
  onSimUpdated,
}: UsePairingModalActionsParams) {
  const [viewOverride, setViewOverride] = useState<PairingModalView | null>(null);
  const [isActionBusy, setIsActionBusy] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [pingStatus, setPingStatus] = useState<string | null>(null);

  useEffect(() => {
    setViewOverride(null);
    setPingStatus(null);
    setRecoveryError(null);
  }, [account?.id]);

  const handleAbortAndClose = useCallback(async () => {
    if (!account) return;
    if (isPairingStageInFlight(activeStage)) {
      setIsActionBusy(true);
      try {
        const phoneDigits = getCanonicalPairingPhoneDigits(account);
        await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/abort`, {
          method: 'POST',
        });
      } catch (err) {
        console.warn('[usePairingModalActions] Abort failed', err);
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
      const phoneDigits = getCanonicalPairingPhoneDigits(account);
      await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/reject`, {
        method: 'POST',
      });
      onSimUpdated?.({ ...account, status: 'OFFLINE' });
      onPaired?.();
      handleClose();
    } finally {
      setIsActionBusy(false);
    }
  }, [account, handleClose, onPaired, onSimUpdated]);

  const handleConfirmSync = useCallback(async () => {
    if (account) {
      const phoneDigits = getCanonicalPairingPhoneDigits(account);
      await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/reconcile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
        timeout: 15_000,
      }).catch(() => undefined);
      onSimUpdated?.({ ...account, status: 'ONLINE' });
    }
    onPaired?.();
    handleClose();
  }, [account, handleClose, onPaired, onSimUpdated]);

  const handleForceRepair = useCallback(() => {
    setViewOverride('ONBOARDING');
    setMode('pair');
    retry('pair');
  }, [retry, setMode]);

  const handleResumeSession = useCallback(async () => {
    if (!account) return;
    const phoneDigits = getCanonicalPairingPhoneDigits(account);
    const endpoint = isMasterFleetAccount(account)
      ? '/api/whatsapp/fleet/master/recover'
      : `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/reconnect`;

    setIsActionBusy(true);
    setRecoveryError(null);
    try {
      const res = await authFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
        timeout: 90_000,
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        message?: string;
      } | null;
      if (res.ok && json?.success !== false) {
        onSimUpdated?.({ ...account, status: 'ONLINE' });
        onPaired?.();
        handleClose();
        return;
      }
      setRecoveryError(
        json?.message ||
          json?.error ||
          `Recovery not possible (HTTP ${res.status}) — needs pairing again.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isTimeoutOrAbort =
        (err instanceof DOMException && err.name === 'AbortError') ||
        msg.toLowerCase().includes('abort');
      setRecoveryError(
        isTimeoutOrAbort
          ? 'Session recovery timed out — WhatsApp Web took too long to respond. Try again or force unlink.'
          : msg || 'Recovery not possible — needs pairing again.'
      );
    } finally {
      setIsActionBusy(false);
    }
  }, [account, handleClose, onPaired, onSimUpdated]);

  const handleSendTestPing = useCallback(async () => {
    if (!account) return;
    setIsActionBusy(true);
    try {
      const phoneDigits = getCanonicalPairingPhoneDigits(account);
      const res = await authFetch(
        `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/sync-status`,
        {
          method: 'POST',
        }
      );
      setPingStatus(res.ok ? 'Ping OK — Session responsive' : 'Ping failed — Check connection');
    } catch (err) {
      console.warn('[usePairingModalActions] Test ping failed', err);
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

  return {
    viewOverride,
    isActionBusy,
    recoveryError,
    pingStatus,
    handleAbortAndClose,
    handleRejectUnlink,
    handleConfirmSync,
    handleForceRepair,
    handleResumeSession,
    handleSendTestPing,
  };
}
