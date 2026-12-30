// src/pages/serverStatus/PairingStepViews.tsx
import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, RefreshCw, AlertTriangle, CheckCircle2, Smartphone } from 'lucide-react';
import { computeCountdownPct } from './pairingModalHelpers.fp';
import { QR_COUNTDOWN_SECONDS } from './useWhatsAppPairing.fp';

export const PairingReadyView: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-8 text-emerald-400">
    <CheckCircle2 className="h-12 w-12" />
    <p className="mt-3 text-sm font-bold">READY — WhatsApp Session Connected Successfully</p>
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

const PAIRING_STAGES = [
  'CLEANING_LOCKS',
  'LAUNCHING_BROWSER',
  'LOADING_WA_WEB',
  'REQUESTING_CODE',
] as const;

const PAIRING_STAGE_META: Record<
  (typeof PAIRING_STAGES)[number],
  { label: string; detail: string; phase: 'PRE' | 'DURING' }
> = {
  CLEANING_LOCKS: {
    label: 'Cleaning Locks',
    detail: 'Removing stale Chromium lockfiles before launch',
    phase: 'PRE',
  },
  LAUNCHING_BROWSER: {
    label: 'Launching Browser',
    detail: 'Starting isolated headless WhatsApp Web session',
    phase: 'PRE',
  },
  LOADING_WA_WEB: {
    label: 'Loading WhatsApp Web',
    detail: 'Connecting to WhatsApp Web & initializing handshake',
    phase: 'PRE',
  },
  REQUESTING_CODE: {
    label: 'Requesting Code / QR',
    detail: 'Generating link code or QR for your phone',
    phase: 'DURING',
  },
};

export const PairingLoadingView: React.FC<{
  message: string | null;
  stage?: string | null;
  progressPct?: number;
}> = ({ message, stage, progressPct }) => {
  const activeIdx = stage ? PAIRING_STAGES.indexOf(stage as (typeof PAIRING_STAGES)[number]) : -1;
  const activeMeta = activeIdx >= 0 ? PAIRING_STAGE_META[PAIRING_STAGES[activeIdx]] : null;
  const currentLifecycle = activeMeta?.phase ?? 'PRE';

  return (
    <div className="flex flex-col items-center justify-center py-6 text-slate-600 dark:text-slate-300">
      <div className="mb-4 flex w-full max-w-sm items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium dark:border-slate-800 dark:bg-slate-900/60">
        <span
          className={
            currentLifecycle === 'PRE'
              ? 'font-semibold text-red-600 dark:text-red-400'
              : 'text-emerald-600 dark:text-emerald-400'
          }
        >
          1. Pre-Pairing
        </span>
        <span className="text-slate-400">→</span>
        <span
          className={
            currentLifecycle === 'DURING'
              ? 'font-semibold text-red-600 dark:text-red-400'
              : 'text-slate-400'
          }
        >
          2. During Pairing
        </span>
        <span className="text-slate-400">→</span>
        <span className="text-slate-400">3. Post-Pairing (Sync &amp; Save)</span>
      </div>

      <RefreshCw className="h-9 w-9 animate-spin text-red-500" />
      <p className="mt-3 text-xs font-semibold text-slate-800 dark:text-slate-100">
        {activeMeta ? activeMeta.label : message || 'Initializing fresh handshake...'}
        {typeof progressPct === 'number' && progressPct > 0 ? ` (${progressPct}%)` : ''}
      </p>
      <p className="mt-1 max-w-xs text-center text-[11px] text-slate-500 dark:text-slate-400">
        {activeMeta ? activeMeta.detail : message || 'Preparing WhatsApp Web session...'}
      </p>

      {activeIdx >= 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {PAIRING_STAGES.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                idx < activeIdx
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : idx === activeIdx
                    ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {PAIRING_STAGE_META[step].label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const PairingErrorView: React.FC<{
  error: string;
  onRetry: () => void;
  onSwitchToQr?: () => void;
  retryAfterSeconds?: number | null;
}> = ({ error, onRetry, onSwitchToQr, retryAfterSeconds }) => {
  const isRateLimited = typeof retryAfterSeconds === 'number' && retryAfterSeconds > 0;
  return (
    <div className="flex flex-col items-center justify-center py-6 text-amber-600 dark:text-amber-300">
      <AlertTriangle className="h-9 w-9 text-amber-500 dark:text-amber-400" />
      {isRateLimited && (
        <span className="mt-2 rounded-full bg-amber-500/15 px-3 py-0.5 font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-300">
          Rate Limited · Retry in {retryAfterSeconds}s
        </span>
      )}
      <p className="mt-2 max-w-sm text-xs">{error}</p>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          disabled={isRateLimited}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {isRateLimited ? `Wait ${retryAfterSeconds}s` : 'Pair Again'}
        </button>
        {onSwitchToQr && (
          <button
            type="button"
            onClick={onSwitchToQr}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Switch to QR
          </button>
        )}
      </div>
    </div>
  );
};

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

export const PairingQrView: React.FC<{
  qrDataUrl: string;
  qrCountdown: number;
  isFallback?: boolean;
}> = ({ qrDataUrl, qrCountdown, isFallback }) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(
    qrDataUrl.startsWith('data:image/') ? qrDataUrl : ''
  );

  useEffect(() => {
    if (!qrDataUrl) {
      setResolvedSrc('');
      return;
    }
    if (qrDataUrl.startsWith('data:image/')) {
      setResolvedSrc(qrDataUrl);
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(qrDataUrl, { width: 176, margin: 1 })
      .then(url => {
        if (!cancelled) setResolvedSrc(url);
      })
      .catch(() => {
        if (!cancelled) setResolvedSrc('');
      });
    return () => {
      cancelled = true;
    };
  }, [qrDataUrl]);

  return (
    <div className="flex flex-col items-center py-2">
      {isFallback && (
        <div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-300">
          Phone code request was rejected — switched to Live QR fallback.
        </div>
      )}
      {resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt="WhatsApp QR Code"
          className="h-40 w-40 rounded-xl bg-white p-2 shadow-sm"
        />
      ) : (
        <div className="flex h-40 w-40 items-center justify-center rounded-xl bg-white p-2 text-xs text-slate-400 shadow-sm">
          Generating QR...
        </div>
      )}
      <div className="mt-3 w-40">
        <progress
          value={qrCountdown}
          max={QR_COUNTDOWN_SECONDS}
          className="h-1.5 w-full overflow-hidden rounded-full accent-emerald-500"
        />
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          QR refreshes in {qrCountdown}s
        </p>
      </div>
    </div>
  );
};
