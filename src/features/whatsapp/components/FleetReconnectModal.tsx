/**
 * FleetReconnectModal.tsx — Guided reconnect modal showing current SIM status,
 * disconnect reason, and step-by-step recovery actions to reach CONNECTED.
 * AEG-042 (<350 lines) | AEG-047 (Strict TypeScript)
 */

import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Circle, RefreshCw, Smartphone, X } from 'lucide-react';
import type { FleetSim } from '../types/fleet.types';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';
import { FleetSimQueueBadge } from './FleetSimQueueBadge';

export interface ReconnectResult {
  ok: boolean;
  status?: string;
  mode?: string;
  locksCleaned?: number;
  restoredFromVault?: boolean;
  error?: string;
}

export interface FleetReconnectModalProps {
  readonly sim: FleetSim | null;
  readonly onClose: () => void;
  readonly onReconnect: (phoneDigits: string) => Promise<ReconnectResult>;
  readonly onOpenPairing: (phoneDigits: string) => void;
}

function resolveDisconnectReason(sim: FleetSim): string {
  if (sim.status === 'READY') {
    return 'WhatsApp Web socket is connected and READY.';
  }
  if (sim.status === 'INITIALIZING' || sim.status === 'SYNCING') {
    return `Reconnect in progress (${sim.status})…`;
  }
  if (sim.status === 'NEEDS_PAIRING') {
    return 'No valid saved session snapshot (.tar.gz) was found on disk, or WhatsApp Web requires fresh pairing.';
  }
  if (sim.status === 'DISCONNECTED') {
    return 'The WhatsApp Web socket is currently disconnected or stale.';
  }
  return `Current SIM state is ${sim.status}.`;
}

export const FleetReconnectModal: React.FC<FleetReconnectModalProps> = ({
  sim,
  onClose,
  onReconnect,
  onOpenPairing,
}) => {
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [resultOk, setResultOk] = useState<boolean | null>(null);
  const [lastResult, setLastResult] = useState<ReconnectResult | null>(null);
  const [activeTab, setActiveTab] = useState<'RECONNECT' | 'PAIRING'>(
    sim?.status === 'NEEDS_PAIRING' ? 'PAIRING' : 'RECONNECT'
  );

  const isBackgroundReconnecting =
    lastResult?.status === 'RECONNECTING' &&
    sim?.status !== 'READY' &&
    sim?.status !== 'NEEDS_PAIRING';

  useEffect(() => {
    if (!sim || lastResult?.status !== 'RECONNECTING') return;
    if (sim.status === 'READY') {
      setResultOk(true);
      setResultMsg('Connected! WhatsApp Web session is now READY.');
    } else if (sim.status === 'NEEDS_PAIRING') {
      setResultOk(false);
      setActiveTab('PAIRING');
      setResultMsg(
        'Saved session expired or requires fresh pairing. Use QR or 8-digit code below.'
      );
    }
  }, [sim, sim?.status, lastResult?.status]);

  if (!sim) return null;

  const reason = resolveDisconnectReason(sim);
  const heartbeatLabel = sim.updatedAt ? new Date(sim.updatedAt).toLocaleTimeString() : 'Just now';

  const handleReconnectClick = async () => {
    setIsReconnecting(true);
    setResultMsg(null);
    setResultOk(null);
    setLastResult(null);
    try {
      const res = await onReconnect(sim.phoneDigits);
      setLastResult(res);
      if (res.status === 'RECONNECTING') {
        setResultOk(null);
        setResultMsg(
          'Reconnect started in background. Waiting for WhatsApp Web to reach READY or NEEDS_PAIRING…'
        );
        return;
      }
      setResultOk(res.ok);
      if (
        !res.ok &&
        (res.mode === 'FALLBACK_PAIRING' ||
          res.mode === 'NEEDS_PAIRING' ||
          res.status === 'NEEDS_PAIRING')
      ) {
        setActiveTab('PAIRING');
        setResultMsg('Session requires fresh pairing. Use QR or 8-digit code below.');
        return;
      }
      setResultMsg(
        res.ok
          ? `Connected: status reached ${res.status ?? 'READY'}${res.restoredFromVault ? ' (restored from saved vault snapshot)' : ''}.`
          : (res.error ??
              `Reconnect stopped at ${res.status ?? 'UNKNOWN'} (${res.mode ?? 'FALLBACK_PAIRING'}). Use Open Pairing Modal below to scan QR / enter pairing code.`)
      );
    } finally {
      setIsReconnecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Reconnect ${sim.label}`}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reconnect {sim.label}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {sim.maskedPhone || maskPhoneDigitsForDisplay(sim.phoneDigits)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reconnect modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/70">
          <button
            type="button"
            onClick={() => setActiveTab('RECONNECT')}
            className={`flex-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeTab === 'RECONNECT'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Reconnect
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PAIRING')}
            className={`flex-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeTab === 'PAIRING'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Pair (QR / Code)
          </button>
        </div>

        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/50">
            <div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Live Status &amp; Heartbeat
              </span>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Last heartbeat: {heartbeatLabel}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  sim.status === 'READY'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : sim.status === 'INITIALIZING' ||
                        sim.status === 'SYNCING' ||
                        isBackgroundReconnecting
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                }`}
              >
                {sim.status === 'READY' ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : sim.status === 'INITIALIZING' ||
                  sim.status === 'SYNCING' ||
                  isBackgroundReconnecting ? (
                  <RefreshCw className="h-3 w-3 animate-spin" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                {sim.status}
              </span>
              <FleetSimQueueBadge phoneDigits={sim.phoneDigits} />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
            <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">Reason</div>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">{reason}</p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Reconnect Stages
            </div>
            <ul className="mt-2 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                {isReconnecting ? (
                  <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-amber-500" />
                ) : lastResult ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
                <span>
                  <strong>1. Session &amp; Lock Check:</strong>{' '}
                  {lastResult
                    ? `Cleaned ${lastResult.locksCleaned ?? 0} stale lock(s).`
                    : 'Clean stale Chromium locks and verify session directory.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                {isReconnecting ? (
                  <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-amber-500" />
                ) : lastResult ? (
                  lastResult.restoredFromVault || lastResult.ok ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  )
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
                <span>
                  <strong>2. Saved Session Restore:</strong>{' '}
                  {lastResult
                    ? lastResult.restoredFromVault
                      ? 'Restored snapshot from vault.'
                      : 'No vault restore needed / used local auth.'
                    : 'Restore saved session snapshot from vault or LocalAuth.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                {isReconnecting || isBackgroundReconnecting ? (
                  <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-amber-500" />
                ) : lastResult ? (
                  lastResult.ok || sim.status === 'READY' ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                  )
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
                <span>
                  <strong>3. Live Heartbeat &amp; READY:</strong>{' '}
                  {lastResult
                    ? isBackgroundReconnecting
                      ? 'Booting WhatsApp Web in background…'
                      : sim.status === 'READY'
                        ? 'Reached READY (CONNECTED).'
                        : `Reached ${lastResult.status ?? 'UNKNOWN'} (${lastResult.mode ?? 'N/A'}).`
                    : 'Connect WhatsApp Web socket to READY.'}
                </span>
              </li>
            </ul>
          </div>

          {resultMsg && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                resultOk === true
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : resultOk === null
                    ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300'
                    : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
              }`}
            >
              {resultOk === true ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : resultOk === null ? (
                <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{resultMsg}</span>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPairing(sim.phoneDigits);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Smartphone className="h-3.5 w-3.5" />
            Open Pairing Modal
          </button>
          <button
            type="button"
            disabled={isReconnecting}
            onClick={() => void handleReconnectClick()}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isReconnecting ? 'animate-spin' : ''}`} />
            {isReconnecting ? 'Reconnecting…' : 'Reconnect Now'}
          </button>
        </div>
      </div>
    </div>
  );
};
