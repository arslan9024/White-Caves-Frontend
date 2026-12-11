// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx
import React, { useState, useEffect, useCallback } from 'react';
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

type PairingTab = 'code' | 'qr';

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
  const [qrStatusMsg, setQrStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const requestPairingCode = useCallback(async (phone: string) => {
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone === '—') {
      setError('No valid phone number configured for this account.');
      return;
    }
    setLoading(true);
    setError(null);
    setPairingCode(null);
    try {
      const res = await authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/pair-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        data?: { pairingCode?: string };
        error?: string;
      } | null;
      if (!res.ok || !json?.success || !json?.data?.pairingCode) {
        throw new Error(json?.error || `Failed to generate pairing code (HTTP ${res.status})`);
      }
      setPairingCode(json.data.pairingCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pairing code request failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const requestQrCode = useCallback(async (phone: string) => {
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone === '—') {
      setError('No valid phone number configured for this account.');
      return;
    }
    setLoading(true);
    setError(null);
    setQrDataUrl(null);
    setQrStatusMsg(null);
    try {
      const res = await authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/qr`, {
        method: 'GET',
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        data?: { qrCode?: string; status?: string; message?: string };
        error?: string;
      } | null;
      if (!res.ok) {
        throw new Error(json?.error || `Failed to load QR code (HTTP ${res.status})`);
      }
      if (json?.data?.status === 'CONNECTED' || json?.data?.status === 'ONLINE') {
        setIsConnected(true);
        setQrDataUrl(null);
        onPaired?.();
      } else if (json?.data?.qrCode) {
        setQrDataUrl(json.data.qrCode);
      } else {
        setQrStatusMsg(json?.data?.message || 'QR not ready yet. Click Refresh to check again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'QR code request failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!account) {
      setPairingCode(null);
      setQrDataUrl(null);
      setQrStatusMsg(null);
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
  }, [account, activeTab, requestPairingCode, requestQrCode]);

  useEffect(() => {
    if (!account || isConnected) return;
    const cleanPhone = account.phone.replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone === '—') return;
    const timer = setInterval(() => {
      void authFetch(`/api/linda/pool/${encodeURIComponent(cleanPhone)}/qr`, {
        method: 'GET',
      })
        .then(res => (res.ok ? res.json() : null))
        .then(
          (
            json: {
              data?: { status?: string; qrCode?: string };
            } | null
          ) => {
            if (json?.data?.status === 'CONNECTED' || json?.data?.status === 'ONLINE') {
              setIsConnected(true);
              setError(null);
              onPaired?.();
            } else if (activeTab === 'qr' && json?.data?.qrCode) {
              setQrDataUrl(json.data.qrCode);
            }
          }
        )
        .catch(() => undefined);
    }, 4000);
    return () => clearInterval(timer);
  }, [account, activeTab, isConnected, onPaired]);

  useEffect(() => {
    if (!qrDataUrl || activeTab !== 'qr' || isConnected) return;
    setQrCountdown(20);
    const tick = setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(tick);
  }, [qrDataUrl, activeTab, isConnected]);

  if (!account) return null;

  const handleCopy = async () => {
    if (!pairingCode) return;
    await navigator.clipboard.writeText(pairingCode).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    if (activeTab === 'code') {
      void requestPairingCode(account.phone);
    } else {
      void requestQrCode(account.phone);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tui-pairing-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-amber-500" />
            <h3
              id="tui-pairing-modal-title"
              className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100"
            >
              Pair WhatsApp Number
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close pairing modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-mono space-y-0.5">
          <div className="font-semibold text-slate-800 dark:text-slate-200">{account.label}</div>
          <div className="text-slate-500 dark:text-slate-400">{account.phone}</div>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-mono transition-colors ${
              activeTab === 'code'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>8-Digit Code</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('qr')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-mono transition-colors ${
              activeTab === 'qr'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Scan QR Code</span>
          </button>
        </div>

        {loading && (
          <div className="py-6 text-center text-xs font-mono text-slate-500 dark:text-slate-400">
            {activeTab === 'code'
              ? 'Requesting fresh 8-digit pairing code...'
              : 'Loading WhatsApp QR code...'}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-[#E31E24]/30 bg-[#E31E24]/10 px-3 py-2.5 text-xs font-mono text-[#E31E24] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isConnected && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-4 text-center space-y-1.5">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
            <div className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              Connected &amp; Linked!
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {account.phone} is now ONLINE in the fleet.
            </p>
          </div>
        )}

        {!isConnected && activeTab === 'code' && pairingCode && !loading && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-3">
              <span className="text-xl font-mono font-bold tracking-widest text-amber-600 dark:text-amber-400">
                {pairingCode}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-relaxed">
              Open WhatsApp on phone → Linked Devices → Link with phone number → Enter{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {pairingCode}
              </span>
              . Code expires in 60 seconds.
            </p>
          </div>
        )}

        {!isConnected && activeTab === 'qr' && !loading && !error && (
          <div className="space-y-3">
            {qrDataUrl ? (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white p-4">
                <img
                  src={qrDataUrl}
                  alt={`WhatsApp QR code for ${account.phone}`}
                  className="w-48 h-48 object-contain"
                />
                <p className="text-[11px] font-mono text-slate-600 text-center">
                  Open WhatsApp on phone → Linked Devices → Link a Device → Scan QR
                </p>
                <p
                  className={`text-[11px] font-mono text-center ${
                    qrCountdown <= 4 ? 'text-amber-600 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {qrCountdown <= 4
                    ? `Refreshing soon (${qrCountdown}s) — wait for new QR before scanning`
                    : `QR valid for ~${qrCountdown}s`}
                </p>
              </div>
            ) : (
              qrStatusMsg && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs font-mono text-amber-600 dark:text-amber-400 text-center">
                  {qrStatusMsg}
                </div>
              )
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{activeTab === 'code' ? 'New Code' : 'Refresh QR'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onPaired?.();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-[#E31E24] text-white hover:bg-[#c8191e]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
