// src/features/whatsapp/PairingCodeView.tsx (< 350 lines | AEG-042)
import React, { useEffect, useState } from 'react';
import { ONE_SECOND_INTERVAL_MS, PAIRING_CODE_COPY_RESET_MS } from './whatsappFleetApi.constants';
import { AlertTriangle, Check, Copy, Loader2, RefreshCw } from 'lucide-react';
import type { PairingModalPhase } from './pairingMachine.fp';
import {
  classifyPairingError,
  getPairingStageMeta,
  type PairingStage,
} from './pairingStageMachine.fp';

export interface PairingCodeViewProps {
  readonly phase: PairingModalPhase;
  readonly code: string | null;
  readonly error: string | null;
  readonly retryAfterSeconds: number | null;
  readonly onRetry: () => void;
}

const HANDSHAKE_TIMEOUT_SECONDS = 25;
const CODE_TTL_SECONDS = 60;

export const PairingCodeView: React.FC<PairingCodeViewProps> = ({
  phase,
  code,
  error,
  retryAfterSeconds,
  onRetry,
}) => {
  const [copied, setCopied] = useState(false);
  const [codeCountdown, setCodeCountdown] = useState(CODE_TTL_SECONDS);
  const [handshakeElapsed, setHandshakeElapsed] = useState(0);

  useEffect(() => {
    if (phase !== 'PREPARING') {
      setHandshakeElapsed(0);
      return;
    }
    const timer = window.setInterval(() => {
      setHandshakeElapsed(prev => prev + 1);
    }, ONE_SECOND_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'CODE_READY' || !code) return;
    setCodeCountdown(CODE_TTL_SECONDS);
    const timer = window.setInterval(() => {
      setCodeCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, ONE_SECOND_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [phase, code]);

  const handleCopy = () => {
    if (!code) return;
    void navigator.clipboard.writeText(code.replace(/-/g, ''));
    setCopied(true);
    window.setTimeout(() => setCopied(false), PAIRING_CODE_COPY_RESET_MS);
  };

  if (phase === 'RATE_LIMITED' || phase === 'FAILED') {
    const classified = classifyPairingError(error);
    const stage: PairingStage = phase === 'RATE_LIMITED' ? 'COOLDOWN' : classified.targetStage;
    const meta = getPairingStageMeta(stage, retryAfterSeconds ?? classified.retryAfterSeconds);
    return (
      <div
        className="flex flex-col items-center gap-3 py-6 text-center"
        data-testid="pairing-error-banner"
      >
        <AlertTriangle className="h-8 w-8 text-red-400" />
        <p className="text-xs font-medium text-red-300">{error || meta.label}</p>
        {meta.retryAfterSeconds > 0 ? (
          <p className="text-[11px] text-slate-400">Retry available in {meta.retryAfterSeconds}s</p>
        ) : null}
        {meta.canRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {meta.recommendForceFresh ? 'Force Fresh Pair & Retry' : 'Retry'}
          </button>
        ) : null}
      </div>
    );
  }

  if (phase === 'PREPARING') {
    const timedOut = handshakeElapsed >= HANDSHAKE_TIMEOUT_SECONDS;
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-red-400" />
        <p className="text-xs font-medium text-slate-200">
          {timedOut
            ? 'Handshake is taking longer than 25s. You can retry now.'
            : `Initializing WhatsApp Web handshake (${handshakeElapsed}s / 25s)...`}
        </p>
        <div className="grid w-full max-w-xs grid-cols-3 gap-1.5 text-[10px] font-medium">
          <div className="rounded bg-emerald-500/15 px-1.5 py-1 text-emerald-400">1. Session</div>
          <div className="rounded bg-red-500/15 px-1.5 py-1 text-red-300">2. Load WA Web</div>
          <div className="rounded bg-slate-800 px-1.5 py-1 text-slate-400">3. Ready</div>
        </div>
        {timedOut ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry Handshake
          </button>
        ) : null}
      </div>
    );
  }

  if (!code) {
    return <p className="py-10 text-xs text-slate-400">Click Generate New Code to begin.</p>;
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <p className="text-xs text-slate-400">
        Enter this 8-digit code in WhatsApp &rarr; Linked Devices &rarr; Link with phone number:
      </p>
      <div
        data-testid="pairing-code-display"
        className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 font-mono text-2xl font-bold tracking-widest text-white"
      >
        {code}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? 'Copied' : 'Copy Code'}
        </button>
        <span className="text-xs text-slate-400">Expires in {codeCountdown}s</span>
      </div>
    </div>
  );
};
