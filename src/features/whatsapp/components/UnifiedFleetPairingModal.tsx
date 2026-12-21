// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/UnifiedFleetPairingModal.tsx
// AEGIS V6.0 | Canonical 2-Zone Stage-Reactive Pairing Modal (< 280 lines)
// ============================================================================

import React, { useCallback, useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, QrCode, RefreshCw, Smartphone, Wifi, X } from 'lucide-react';
import type { Socket } from 'socket.io-client';
import type { FleetSim, FleetSimStatus, PairingStageEvent } from '../types/fleet.types';
import { PairingStageStepper } from './PairingStageStepper';

type PairingMode = 'CODE' | 'QR';

interface UnifiedFleetPairingModalProps {
  readonly sim: FleetSim | null;
  readonly socket: Socket | null;
  readonly onClose: (shouldReconcile: boolean, simId?: string) => void;
  readonly onStageEvent: (event: PairingStageEvent) => void;
}

export const UnifiedFleetPairingModal: React.FC<UnifiedFleetPairingModalProps> = ({
  sim,
  socket,
  onClose,
  onStageEvent,
}) => {
  const [mode, setMode] = useState<PairingMode>('CODE');
  const [stage, setStage] = useState<FleetSimStatus>('INITIALIZING');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrCountdown, setQrCountdown] = useState<number>(60);
  const [progressPct, setProgressPct] = useState<number>(10);
  const [message, setMessage] = useState<string>('Requesting pairing lifecycle from server...');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const triggerPairingRequest = useCallback(async (targetSim: FleetSim) => {
    setIsStarting(true);
    setErrorText(null);
    setPairingCode(null);
    setQrDataUrl(null);
    setStage('INITIALIZING');
    setProgressPct(15);
    setMessage(`Initializing session for ${targetSim.simId} (${targetSim.maskedPhone})...`);

    try {
      const res = await fetch(
        `/api/whatsapp/fleet/sims/${encodeURIComponent(targetSim.simId)}/pair`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        const reason =
          res.status === 429
            ? 'Rate limit (429) reached. Wait briefly before retrying.'
            : data?.error || 'Failed to start pairing lifecycle';
        throw new Error(reason);
      }
      if (data?.pairingCode) {
        setPairingCode(data.pairingCode);
        setStage('PAIRING');
        setProgressPct(40);
        setMessage('Enter this 8-character code on WhatsApp > Linked Devices.');
      }
      if (data?.qrDataUrl) {
        setQrDataUrl(data.qrDataUrl);
        setQrCountdown(60);
      }
    } catch (err) {
      setStage('DISCONNECTED');
      setErrorText(err instanceof Error ? err.message : 'Pairing initialization failed.');
    } finally {
      setIsStarting(false);
    }
  }, []);

  useEffect(() => {
    if (!sim) return;
    void triggerPairingRequest(sim);
  }, [sim, triggerPairingRequest]);

  useEffect(() => {
    if (!sim || !socket) return;

    const handleStage = (evt: PairingStageEvent) => {
      if (evt.simId !== sim.simId) return;
      setStage(evt.stage);
      setProgressPct(evt.progressPct);
      setMessage(evt.message);
      if (evt.pairingCode) setPairingCode(evt.pairingCode);
      if (evt.error) setErrorText(evt.error);
      onStageEvent(evt);
    };

    socket.on('whatsapp:session:stage', handleStage);
    return () => {
      socket.off('whatsapp:session:stage', handleStage);
    };
  }, [sim, socket, onStageEvent]);

  useEffect(() => {
    if (mode !== 'QR' || stage !== 'PAIRING' || qrCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, stage, qrCountdown]);

  const handleCopyCode = useCallback(async () => {
    if (!pairingCode) return;
    await navigator.clipboard?.writeText(pairingCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, [pairingCode]);

  if (!sim) return null;

  const isLiveReady = stage === 'READY';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Pair ${sim.label}`}
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
        {/* Top Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {sim.label}
              </h3>
              <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-slate-800">
                {sim.role}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Wifi className="h-3 w-3" />
                {socket?.connected ? 'Live' : 'Connecting'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              ID: <span className="font-mono">{sim.simId}</span> · {sim.maskedPhone}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClose(true, sim.simId)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
            aria-label="Close pairing modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 5-Stage Horizontal Progress Stepper */}
        <PairingStageStepper currentStage={stage} progressPct={progressPct} message={message} />

        {/* Center Stage Viewport */}
        <div className="mt-4 space-y-3">
          {!isLiveReady && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setMode('CODE')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                  mode === 'CODE'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                8-Digit Phone Code
              </button>
              <button
                type="button"
                onClick={() => setMode('QR')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                  mode === 'QR'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                QR Code Scan
              </button>
            </div>
          )}

          {mode === 'CODE' && pairingCode && !isLiveReady && (
            <div className="rounded-lg border-2 border-dashed border-emerald-500/60 bg-emerald-500/5 p-4 text-center">
              <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                Linked Device Pairing Code
              </span>
              <div className="mt-2 flex items-center justify-center gap-3">
                <span className="font-mono text-2xl font-bold tracking-[0.25em] text-emerald-600 dark:text-emerald-400">
                  {pairingCode}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}

          {mode === 'QR' && !isLiveReady && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="WhatsApp Pairing QR"
                  className="h-44 w-44 rounded-md bg-white p-2"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-md border border-dashed border-slate-300 text-xs text-slate-500">
                  QR ready on WhatsApp handshake
                </div>
              )}
              <span className="mt-2 font-mono text-[11px] text-slate-500">
                Expires in {qrCountdown}s
              </span>
            </div>
          )}

          {isLiveReady && (
            <div className="flex items-center gap-2.5 rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Device linked and 3-shard vault verified. Ready for dispatch.</span>
            </div>
          )}

          {errorText && (
            <div className="rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {errorText}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-end gap-2">
          {!isLiveReady && (
            <button
              type="button"
              disabled={isStarting}
              onClick={() => void triggerPairingRequest(sim)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isStarting ? 'animate-spin' : ''}`} />
              {isStarting ? 'Requesting...' : 'Retry Pairing'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose(true, sim.simId)}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            {isLiveReady ? 'Done & View in Fleet' : 'Close & Sync Row'}
          </button>
        </div>
      </div>
    </div>
  );
};
