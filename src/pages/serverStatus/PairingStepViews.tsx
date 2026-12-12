// src/pages/serverStatus/PairingStepViews.tsx
import React from 'react';
import { Copy, Check, RefreshCw, AlertTriangle, CheckCircle2, Smartphone } from 'lucide-react';
import { computeCountdownPct } from './pairingModalHelpers.fp';

export const PairingReadyView: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-8 text-emerald-400">
    <CheckCircle2 className="h-12 w-12" />
    <p className="mt-3 text-sm font-bold">READY — WhatsApp Session Connected</p>
  </div>
);

export const PairingAuthenticatingView: React.FC<{ message: string | null }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-8 text-sky-300">
    <Smartphone className="h-10 w-10 animate-pulse text-sky-400" />
    <p className="mt-3 text-sm font-semibold">Saving Session on Phone...</p>
    <p className="mt-1 max-w-xs text-xs text-slate-400">
      {message || 'Keep WhatsApp open on your phone while the linked-device name is saved.'}
    </p>
  </div>
);

export const PairingLoadingView: React.FC<{ message: string | null }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-10 text-slate-300">
    <RefreshCw className="h-8 w-8 animate-spin text-red-400" />
    <p className="mt-3 text-xs">{message || 'Initializing fresh handshake...'}</p>
  </div>
);

export const PairingErrorView: React.FC<{ error: string; onRetry: () => void }> = ({
  error,
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center py-6 text-amber-300">
    <AlertTriangle className="h-8 w-8 text-amber-400" />
    <p className="mt-2 text-xs">{error}</p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
    >
      <RefreshCw className="h-3.5 w-3.5" /> Retry Pairing
    </button>
  </div>
);

export const PairingCodeView: React.FC<{
  pairingCode: string;
  codeCountdown: number;
  copied: boolean;
  onCopy: () => void;
}> = ({ pairingCode, codeCountdown, copied, onCopy }) => (
  <div className="flex flex-col items-center py-4">
    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
      Browser Ready · Valid {codeCountdown}s
    </span>
    <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900 px-6 py-4 font-mono text-2xl font-bold tracking-widest text-white">
      {pairingCode}
    </div>
    <button
      type="button"
      onClick={onCopy}
      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
    >
      {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
      {copied ? 'Copied!' : 'Copy Code'}
    </button>
  </div>
);

export const PairingQrView: React.FC<{ qrDataUrl: string; qrCountdown: number }> = ({
  qrDataUrl,
  qrCountdown,
}) => (
  <div className="flex flex-col items-center py-2">
    <img src={qrDataUrl} alt="WhatsApp QR Code" className="h-44 w-44 rounded-lg bg-white p-2" />
    <div className="mt-3 w-44">
      <progress
        value={qrCountdown}
        max={20}
        className="h-1.5 w-full overflow-hidden rounded-full accent-emerald-500"
      />
      <p className="mt-1 text-[11px] text-slate-400">QR refreshes in {qrCountdown}s</p>
    </div>
  </div>
);
