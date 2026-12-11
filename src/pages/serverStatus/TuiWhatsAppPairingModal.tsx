// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  QrCode,
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { authFetch } from '../../utils/authFetch';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import {
  type PairingTab,
  type PairingApiResponse,
  cleanPhoneForPairing,
  formatCodeForDisplay,
  isAbortError,
  computeCountdownPct,
} from './pairingModalHelpers.fp';

interface TuiWhatsAppPairingModalProps {
  account: WhatsAppFleetAccount | null;
  onClose: () => void;
  onPaired?: () => void;
}

export const TuiWhatsAppPairingModal: React.FC<TuiWhatsAppPairingModalProps> = ({
  account,
  onClose,
  onPaired,
}) => {
  const [activeTab, setActiveTab] = useState<PairingTab>('code');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrCountdown, setQrCountdown] = useState<number>(20);
  const [codeCountdown, setCodeCountdown] = useState<number>(120);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const abortActiveRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    abortActiveRequest();
    if (account?.phone) {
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
      const cleanPhone = cleanPhoneForPairing(phone);
      if (!cleanPhone || cleanPhone === '—') {
        setError('No valid phone number configured for this account.');
        return;
      }
      abortActiveRequest();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);
      setPairingCode(null);
      setQrDataUrl(null);
      setStatusMsg('Closing previous session & initializing fresh handshake...');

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
            setError(`${json.error || 'Pairing code unavailable'} — switching to Live QR.`);
            setActiveTab('qr');
            return;
          }
          throw new Error(json?.error || `Failed to generate pairing code (HTTP ${res.status})`);
        }
        setPairingCode(formatCodeForDisplay(json.data.pairingCode));
        setCodeCountdown(120);
        setStatusMsg(null);
      } catch (err) {
        if (!isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Pairing code request failed');
        }
        setStatusMsg(null);
      } finally {
        setLoading(false);
      }
    },
    [abortActiveRequest]
  );

  const requestQrCode = useCallback(
    async (phone: string) => {
      const cleanPhone = cleanPhoneForPairing(phone);
      if (!cleanPhone || cleanPhone === '—') {
        setError('No valid phone number configured for this account.');
        return;
      }
      abortActiveRequest();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);
      setQrDataUrl(null);
      setPairingCode(null);
      setStatusMsg('Closing previous session & initializing fresh handshake...');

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
          setIsConnected(true);
          setQrDataUrl(null);
          setStatusMsg(null);
          onPaired?.();
        } else if (json?.data?.qrCode || json?.data?.qr) {
          setQrDataUrl(json.data.qrCode || json.data.qr || null);
          setQrCountdown(20);
          setStatusMsg(null);
        } else {
          setStatusMsg(json?.data?.message || 'QR not ready yet. Click Refresh QR to check again.');
        }
      } catch (err) {
        if (!isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'QR code request failed');
        }
        setStatusMsg(null);
      } finally {
        setLoading(false);
      }
    },
    [abortActiveRequest, onPaired]
  );

  useEffect(() => {
    if (!account) {
      abortActiveRequest();
      setPairingCode(null);
      setQrDataUrl(null);
      setStatusMsg(null);
      setError(null);
      setIsConnected(false);
      return;
    }
    setCopied(false);
    setIsConnected(false);
    if (activeTab === 'code') {
      void requestPairingCode(account.phone);
    } else {
      void requestQrCode(account.phone);
    }
    return () => abortActiveRequest();
  }, [account, activeTab, requestPairingCode, requestQrCode, abortActiveRequest]);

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

  if (!account) return null;

  const handleCopyCode = () => {
    if (!pairingCode) return;
    void navigator.clipboard.writeText(pairingCode.replace(/-/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white">Pair WhatsApp Account</h3>
            <p className="text-xs text-slate-400">
              {account.id} ({account.phone})
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex gap-2 rounded-xl bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              activeTab === 'code' ? 'bg-red-500 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <KeyRound className="h-4 w-4" /> 8-Digit Phone Code
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('qr')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              activeTab === 'qr' ? 'bg-red-500 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <QrCode className="h-4 w-4" /> Live QR
          </button>
        </div>

        <div className="mt-5 min-h-[220px] rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
          {isConnected ? (
            <div className="flex flex-col items-center justify-center py-8 text-emerald-400">
              <CheckCircle2 className="h-12 w-12" />
              <p className="mt-3 text-sm font-bold">READY — WhatsApp Session Connected</p>
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-300">
              <RefreshCw className="h-8 w-8 animate-spin text-red-400" />
              <p className="mt-3 text-xs">{statusMsg || 'Initializing fresh handshake...'}</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-6 text-amber-300">
              <AlertTriangle className="h-8 w-8 text-amber-400" />
              <p className="mt-2 text-xs">{error}</p>
            </div>
          ) : activeTab === 'code' && pairingCode ? (
            <div className="flex flex-col items-center py-4">
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                Browser Ready · Valid {codeCountdown}s
              </span>
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900 px-6 py-4 font-mono text-2xl font-bold tracking-widest text-white">
                {pairingCode}
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? 'Copied' : 'Copy 8-Digit Code'}
              </button>
            </div>
          ) : activeTab === 'qr' && qrDataUrl ? (
            <div className="flex flex-col items-center">
              <div className="mb-2 flex gap-2">
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Browser Ready
                </span>
                <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                  QR Frame Active ({qrCountdown}s)
                </span>
              </div>
              <div className="rounded-xl bg-white p-6">
                <img src={qrDataUrl} alt="WhatsApp Pairing QR" className="h-44 w-44" />
              </div>
              <progress
                value={qrCountdown}
                max={20}
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full accent-emerald-500"
              />
            </div>
          ) : (
            <p className="py-12 text-xs text-slate-400">
              {statusMsg || 'Click Refresh to generate a new session.'}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              activeTab === 'code'
                ? requestPairingCode(account.phone)
                : requestQrCode(account.phone)
            }
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {activeTab === 'code' ? 'Generate New Code' : 'Refresh QR'}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
