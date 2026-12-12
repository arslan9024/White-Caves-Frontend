// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx
import React from 'react';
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
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { computeCountdownPct } from './pairingModalHelpers.fp';
import { useWhatsAppPairing } from './useWhatsAppPairing';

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
  const {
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
  } = useWhatsAppPairing(account, onClose, onPaired);

  if (!account) return null;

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
