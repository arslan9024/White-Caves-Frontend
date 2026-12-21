// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/TuiWhatsAppPairingModal.tsx
// AEGIS V6.0 | Multi-Stage Real-Time Pairing Modal with Close-Sync
// ============================================================================

import React, { useEffect, useState, useCallback } from 'react';
import type { Socket } from 'socket.io-client';
import type { FleetSim, FleetSimStatus, PairingStageEvent } from '../types/fleet.types';
import { PairingStageStepper } from './PairingStageStepper';

interface TuiWhatsAppPairingModalProps {
  readonly sim: FleetSim | null;
  readonly socket: Socket | null;
  readonly onClose: (shouldReconcile: boolean) => void;
  readonly onStageEvent: (event: PairingStageEvent) => void;
}

export const TuiWhatsAppPairingModal: React.FC<TuiWhatsAppPairingModalProps> = ({
  sim,
  socket,
  onClose,
  onStageEvent,
}) => {
  const [stage, setStage] = useState<FleetSimStatus>('INITIALIZING');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number>(10);
  const [message, setMessage] = useState<string>('Requesting pairing lifecycle from server...');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);

  const triggerPairingRequest = useCallback(async (targetSim: FleetSim) => {
    setIsStarting(true);
    setErrorText(null);
    setPairingCode(null);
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
      if (!res.ok) throw new Error(data?.error || 'Failed to start pairing lifecycle');
      if (data?.pairingCode) {
        setPairingCode(data.pairingCode);
        setStage('PAIRING');
        setProgressPct(40);
        setMessage('Enter this 8-character code on WhatsApp > Linked Devices.');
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

  if (!sim) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Multi-Stage Pairing: {sim.label}
            </h3>
            <p className="text-xs text-slate-500">
              ID: <span className="font-mono">{sim.simId}</span> · Role: {sim.role} ·{' '}
              {sim.maskedPhone}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClose(true)}
            className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Close
          </button>
        </div>

        <PairingStageStepper currentStage={stage} progressPct={progressPct} message={message} />

        {pairingCode && stage === 'PAIRING' && (
          <div className="my-4 rounded-lg border-2 border-dashed border-emerald-500/60 bg-emerald-500/5 p-4 text-center">
            <span className="block text-[11px] uppercase tracking-wider text-slate-500">
              Linked Device Pairing Code
            </span>
            <span className="mt-1 block font-mono text-2xl font-bold tracking-[0.25em] text-emerald-600 dark:text-emerald-400">
              {pairingCode}
            </span>
          </div>
        )}

        {errorText && (
          <div className="mt-3 rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {errorText}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isStarting}
            onClick={() => void triggerPairingRequest(sim)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            {isStarting ? 'Requesting...' : 'Retry Handshake'}
          </button>
          <button
            type="button"
            onClick={() => onClose(true)}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            {stage === 'READY' ? 'Done & Sync Fleet' : 'Close & Sync Row'}
          </button>
        </div>
      </div>
    </div>
  );
};
