// src/components/whatsapp/PairingCodePanel.tsx (< 350 lines | AEG-042 & AEG-056)
import React, { useState } from 'react';
import { Check, Copy, RefreshCw, AlertTriangle, Clock } from 'lucide-react';
import type { PairingPhase } from '../../utils/whatsapp/pairingState.fp';
import { PairingLoadingView, PairingReadyView } from '../../pages/serverStatus/PairingStepViews';

function formatCooldownTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface PairingCodePanelProps {
  readonly phase: PairingPhase;
  readonly code: string | null;
  readonly qrCode?: string | null;
  readonly remainingSeconds: number;
  readonly retryAfterSeconds: number;
  readonly error: string | null;
  readonly stage?: string | null;
  readonly stageMessage?: string | null;
  readonly progressPct?: number;
  readonly onRetry: () => void;
  readonly onForceFreshRetry?: () => void;
}

export const PairingCodePanel: React.FC<PairingCodePanelProps> = ({
  phase,
  code,
  qrCode,
  remainingSeconds,
  retryAfterSeconds,
  error,
  stage,
  stageMessage,
  progressPct,
  onRetry,
  onForceFreshRetry,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code.replace(/-/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (phase === 'TEARDOWN' || phase === 'INITIALIZING') {
    const isTeardown = phase === 'TEARDOWN';
    return (
      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-2 flex items-center justify-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-red-500" />
          <span>
            {isTeardown
              ? 'Clearing stale Chromium session & locks...'
              : 'Loading WhatsApp Web & initializing handshake (up to 25s)...'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-medium">
          <div
            className={`rounded px-1.5 py-1 ${isTeardown ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}
          >
            1. Clean Session
          </div>
          <div
            className={`rounded px-1.5 py-1 ${!isTeardown ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}
          >
            2. Load WA Web
          </div>
          <div className="rounded bg-slate-200/70 px-1.5 py-1 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            3. Ready to Pair
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'LOGGING_IN') {
    return (
      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        <PairingLoadingView
          stage={stage ?? 'AUTHENTICATED'}
          message={stageMessage ?? 'Logging in & syncing WhatsApp session...'}
          progressPct={progressPct ?? 75}
        />
      </div>
    );
  }

  if (phase === 'READY') {
    return (
      <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
        <PairingReadyView />
      </div>
    );
  }

  if (phase === 'ERROR' || phase === 'RATE_LIMITED') {
    const isCooldownActive = retryAfterSeconds > 0;
    const isTimeout = Boolean(error && error.toLowerCase().includes('timed out'));
    return (
      <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
        <div className="mb-2 flex items-start gap-2 font-semibold">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error ?? 'Pairing handshake failed'}</span>
        </div>
        {isTimeout && !isCooldownActive && (
          <p className="mb-3 text-[11px] text-red-600/90 dark:text-red-300/90">
            WhatsApp Web took too long to respond or a stale browser lock blocked startup.
          </p>
        )}
        {isCooldownActive && (
          <div className="mb-3 flex items-center justify-between rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              WhatsApp cooldown active — please wait
            </span>
            <span className="font-mono text-sm font-bold tabular-nums">
              {formatCooldownTimer(retryAfterSeconds)}
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isCooldownActive}
            onClick={isTimeout && onForceFreshRetry ? onForceFreshRetry : onRetry}
            className="inline-flex items-center gap-1.5 rounded bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {isCooldownActive
              ? `Retry in ${formatCooldownTimer(retryAfterSeconds)}`
              : isTimeout && onForceFreshRetry
                ? 'Force Fresh Pair & Retry'
                : 'Retry'}
          </button>
        </div>
      </div>
    );
  }

  if (!code && !qrCode) return null;

  if (qrCode && !code) {
    return (
      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-950">
        <img
          src={qrCode}
          alt="WhatsApp Pairing QR Code"
          className="mx-auto h-40 w-40 rounded-lg border border-slate-200 bg-white p-1.5 dark:border-slate-700"
        />
        <div className="mt-2 text-xs text-slate-500">Expires in {remainingSeconds}s</div>
      </div>
    );
  }

  return (
    <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-950">
      <div className="font-mono text-2xl font-bold tracking-widest text-slate-900 dark:text-white">
        {code}
      </div>
      <div className="mt-1 text-xs text-slate-500">Expires in {remainingSeconds}s</div>
      <button
        type="button"
        onClick={handleCopy}
        className="mt-2 inline-flex items-center gap-1 rounded bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? 'Copied' : 'Copy Code'}
      </button>
    </div>
  );
};
