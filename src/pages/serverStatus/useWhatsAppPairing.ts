// src/pages/serverStatus/useWhatsAppPairing.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { authFetch } from '../../utils/authFetch';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import {
  type PairingPhase,
  type PairingMachineState,
  INITIAL_PAIRING_STATE,
  canCancelPairing,
  isHandshakeProtected,
  transitionPairingState,
} from './pairingStateMachine.fp';
import {
  type PairingTab,
  type PairingApiResponse,
  cleanPhoneForPairing,
  formatCodeForDisplay,
  isAbortError,
} from './pairingModalHelpers.fp';

export interface UseWhatsAppPairingResult {
  phase: PairingPhase;
  activeTab: PairingTab;
  setActiveTab: (tab: PairingTab) => void;
  pairingCode: string | null;
  qrDataUrl: string | null;
  qrCountdown: number;
  codeCountdown: number;
  statusMsg: string | null;
  loading: boolean;
  error: string | null;
  copied: boolean;
  isConnected: boolean;
  requestPairingCode: (phone: string) => Promise<void>;
  requestQrCode: (phone: string) => Promise<void>;
  handleClose: () => void;
  handleCopyCode: () => void;
}

export function useWhatsAppPairing(
  account: WhatsAppFleetAccount | null,
  onClose: () => void,
  onPaired?: () => void
): UseWhatsAppPairingResult {
  const [activeTab, setActiveTab] = useState<PairingTab>('code');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrCountdown, setQrCountdown] = useState<number>(20);
  const [codeCountdown, setCodeCountdown] = useState<number>(120);
  const [machine, setMachine] = useState<PairingMachineState>(INITIAL_PAIRING_STATE);
  const machineRef = useRef<PairingMachineState>(INITIAL_PAIRING_STATE);
  const dispatchMachine = useCallback((event: Parameters<typeof transitionPairingState>[1]) => {
    const next = transitionPairingState(machineRef.current, event);
    machineRef.current = next;
    setMachine(next);
  }, []);

  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const loading = machine.phase === 'REQUESTING';
  const error = machine.error;
  const statusMsg = machine.statusMsg;
  const isConnected = machine.phase === 'READY';

  const abortActiveRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    abortActiveRequest();
    if (account?.phone && canCancelPairing(machineRef.current.phase)) {
      const cleanPhone = cleanPhoneForPairing(account.phone);
      if (cleanPhone && cleanPhone !== '—') {
        void authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/pair-cancel`, {
          method: 'POST',
        }).catch(() => undefined);
      }
    }
    onClose();
  }, [abortActiveRequest, account, onClose]);

  const requestPairingCode = useCallback(
    async (phone: string) => {
      if (isHandshakeProtected(machineRef.current.phase)) return;
      const cleanPhone = cleanPhoneForPairing(phone);
      if (!cleanPhone || cleanPhone === '—') {
        dispatchMachine({
          type: 'FAIL',
          error: 'No valid phone number configured for this account.',
        });
        return;
      }
      abortActiveRequest();
      const controller = new AbortController();
      abortRef.current = controller;

      setPairingCode(null);
      setQrDataUrl(null);
      dispatchMachine({ type: 'REQUEST_START' });

      try {
        const res = await authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/pair-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
          signal: controller.signal,
        });
        const json = (await res.json().catch(() => null)) as PairingApiResponse | null;
        if (!res.ok || !json?.success || !json?.data?.pairingCode) {
          if (json?.fallbackToQr) {
            dispatchMachine({
              type: 'FAIL',
              error: `${json.error || 'Pairing code unavailable'} — switching to Live QR.`,
            });
            setActiveTab('qr');
            return;
          }
          throw new Error(json?.error || `Failed to generate pairing code (HTTP ${res.status})`);
        }
        setPairingCode(formatCodeForDisplay(json.data.pairingCode));
        setCodeCountdown(120);
        dispatchMachine({ type: 'ARTIFACT_RECEIVED' });
      } catch (err) {
        if (!isAbortError(err)) {
          dispatchMachine({
            type: 'FAIL',
            error: err instanceof Error ? err.message : 'Pairing code request failed',
          });
        }
      }
    },
    [abortActiveRequest, dispatchMachine]
  );

  const requestQrCode = useCallback(
    async (phone: string) => {
      if (isHandshakeProtected(machineRef.current.phase)) return;
      const cleanPhone = cleanPhoneForPairing(phone);
      if (!cleanPhone || cleanPhone === '—') {
        dispatchMachine({
          type: 'FAIL',
          error: 'No valid phone number configured for this account.',
        });
        return;
      }
      abortActiveRequest();
      const controller = new AbortController();
      abortRef.current = controller;

      setQrDataUrl(null);
      setPairingCode(null);
      dispatchMachine({ type: 'REQUEST_START' });

      try {
        await authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/qr-refresh`, {
          method: 'POST',
          signal: controller.signal,
        });
        const res = await authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/qr`, {
          method: 'GET',
          signal: controller.signal,
        });
        const json = (await res.json().catch(() => null)) as PairingApiResponse | null;
        if (!res.ok) {
          throw new Error(json?.error || `Failed to load QR code (HTTP ${res.status})`);
        }
        if (
          json?.data?.status === 'CONNECTED' ||
          json?.data?.status === 'ONLINE' ||
          json?.data?.status === 'READY'
        ) {
          setQrDataUrl(null);
          dispatchMachine({ type: 'READY' });
          onPaired?.();
        } else if (json?.data?.status === 'AUTHENTICATING') {
          dispatchMachine({ type: 'PHONE_AUTHENTICATING', message: json?.data?.message });
        } else if (json?.data?.qrCode || json?.data?.qr) {
          setQrDataUrl(json.data.qrCode || json.data.qr || null);
          setQrCountdown(20);
          dispatchMachine({ type: 'ARTIFACT_RECEIVED' });
        } else {
          dispatchMachine({
            type: 'FAIL',
            error: json?.data?.message || 'QR not ready yet. Click Retry Pairing to check again.',
          });
        }
      } catch (err) {
        if (!isAbortError(err)) {
          dispatchMachine({
            type: 'FAIL',
            error: err instanceof Error ? err.message : 'QR code request failed',
          });
        }
      }
    },
    [abortActiveRequest, dispatchMachine, onPaired]
  );

  useEffect(() => {
    if (!account) {
      abortActiveRequest();
      setPairingCode(null);
      setQrDataUrl(null);
      dispatchMachine({ type: 'RESET' });
      return;
    }
    setCopied(false);
    if (activeTab === 'code') {
      void requestPairingCode(account.phone);
    } else {
      void requestQrCode(account.phone);
    }
    return () => abortActiveRequest();
  }, [account, activeTab, requestPairingCode, requestQrCode, abortActiveRequest, dispatchMachine]);

  useEffect(() => {
    if (!qrDataUrl || isConnected) return;
    const timer = setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [qrDataUrl, isConnected]);

  useEffect(() => {
    if (!pairingCode || isConnected) return;
    const timer = setInterval(() => {
      setCodeCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [pairingCode, isConnected]);

  const handleCopyCode = useCallback(() => {
    if (!pairingCode) return;
    void navigator.clipboard.writeText(pairingCode.replace(/-/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [pairingCode]);

  return {
    phase: machine.phase,
    activeTab,
    setActiveTab,
    pairingCode,
    qrDataUrl,
    qrCountdown,
    codeCountdown,
    statusMsg,
    loading,
    error,
    copied,
    isConnected,
    requestPairingCode,
    requestQrCode,
    handleClose,
    handleCopyCode,
  };
}
