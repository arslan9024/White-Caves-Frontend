// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/UnifiedFleetPairingModal.tsx
// AEGIS V6.0 | Laptop-First Command-Center Pairing Modal (< 350 lines, AEG-042)
// ============================================================================

import React, { useEffect, useState } from 'react';
import { Activity, BookOpen, RefreshCw, Smartphone, Wifi, X } from 'lucide-react';
import type { Socket } from 'socket.io-client';
import type { FleetSim, PairingStageEvent } from '../types/fleet.types';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';
import { PairingStageStepper } from './PairingStageStepper';
import { AEGIS_MODAL } from '../../../styles/aegisTokens.styles';
import { PairingDiagnosticsTab, PairingGuideTab, type PairingLogEntry } from './PairingModalTabs';
import { PairingMethodsPanel } from './PairingMethodsPanel';
import { useUnifiedFleetPairing } from '../hooks/useUnifiedFleetPairing';

type ModalTab = 'PAIR' | 'DIAGNOSTICS' | 'GUIDE';

interface UnifiedFleetPairingModalProps {
  readonly sim: FleetSim | null;
  readonly socket: Socket | null;
  readonly onClose: (shouldReconcile: boolean, phoneDigits?: string) => void;
  readonly onStageEvent: (event: PairingStageEvent) => void;
}

const UnifiedFleetPairingModal: React.FC<UnifiedFleetPairingModalProps> = ({
  sim,
  socket,
  onClose,
  onStageEvent,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('PAIR');
  const {
    stage,
    pairingCode,
    qrDataUrl,
    qrCountdown,
    progressPct,
    message,
    errorText,
    isStarting,
    copied,
    logs,
    triggerPairingRequest,
    handleCopyCode,
  } = useUnifiedFleetPairing(sim, socket, onStageEvent);

  useEffect(() => {
    if (sim) setActiveTab('PAIR');
  }, [sim]);

  if (!sim) return null;

  const isLiveReady = stage === 'READY';

  return (
    <div
      className={AEGIS_MODAL.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={`Pair ${sim.label}`}
    >
      <div className={AEGIS_MODAL.card}>
        {/* Fixed Header */}
        <div className={AEGIS_MODAL.header}>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{sim.label}</h3>
            <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-slate-800">
              {sim.role}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Wifi className="h-3 w-3" />
              {socket?.connected ? 'Live' : 'Connecting'}
            </span>
            <span className="text-xs text-slate-500">
              Key: <span className="font-mono">{maskPhoneDigitsForDisplay(sim.phoneDigits)}</span> ·{' '}
              {sim.maskedPhone}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onClose(true, sim.phoneDigits)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
            aria-label="Close pairing modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Fixed Tab Bar */}
        <div className="flex shrink-0 items-center gap-1 border-b border-slate-200 bg-slate-50/70 px-5 py-2 dark:border-slate-800 dark:bg-slate-900/40">
          <button
            type="button"
            onClick={() => setActiveTab('PAIR')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'PAIR'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Pair Device
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('DIAGNOSTICS')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'DIAGNOSTICS'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            Live Logs & Diagnostics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('GUIDE')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'GUIDE'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Troubleshooting & Guide
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'PAIR' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              {/* Left 5 Cols: 5-Stage Progress + Compact Event Log */}
              <div className="flex flex-col gap-3 md:col-span-5">
                <PairingStageStepper
                  currentStage={stage}
                  progressPct={progressPct}
                  message={message}
                />
                {errorText && (
                  <div className="rounded-md border border-red-300 bg-red-50 p-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {errorText}
                  </div>
                )}
                <div className="rounded-lg border border-slate-200 bg-slate-950 p-2.5 text-[11px] text-slate-300 dark:border-slate-800">
                  <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Stage Event Log
                  </div>
                  <div className="max-h-24 space-y-1 overflow-y-auto font-mono">
                    {logs.slice(0, 4).map((entry: PairingLogEntry) => (
                      <div key={entry.id} className="truncate">
                        <span className="text-slate-500">{entry.timestamp}</span>{' '}
                        <span className={entry.isError ? 'text-red-400' : 'text-emerald-400'}>
                          [{entry.stage}]
                        </span>{' '}
                        {entry.message}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: Side-by-Side 8-Digit Code & QR Scan */}
              <div className="md:col-span-7">
                <PairingMethodsPanel
                  isLiveReady={isLiveReady}
                  pairingCode={pairingCode}
                  qrDataUrl={qrDataUrl}
                  qrCountdown={qrCountdown}
                  copied={copied}
                  isStarting={isStarting}
                  onCopyCode={() => void handleCopyCode()}
                  onRefresh={() => void triggerPairingRequest(sim)}
                />
              </div>
            </div>
          )}

          {activeTab === 'DIAGNOSTICS' && (
            <PairingDiagnosticsTab
              sim={sim}
              stage={stage}
              progressPct={progressPct}
              socketConnected={Boolean(socket?.connected)}
              logs={logs}
            />
          )}

          {activeTab === 'GUIDE' && (
            <PairingGuideTab
              maskedPhone={sim.maskedPhone}
              stage={stage}
              errorText={errorText}
              isResetting={isStarting}
              onResetAndRetry={() => {
                setActiveTab('PAIR');
                void triggerPairingRequest(sim);
              }}
            />
          )}
        </div>

        {/* Fixed Footer */}
        <div className={AEGIS_MODAL.footer}>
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
            onClick={() => onClose(true, sim.phoneDigits)}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            {isLiveReady ? 'Done & View in Fleet' : 'Close & Sync Row'}
          </button>
        </div>
      </div>
    </div>
  );
};
