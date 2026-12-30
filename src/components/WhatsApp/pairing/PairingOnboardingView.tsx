// ============================================================================
// FILE: src/components/whatsapp/pairing/PairingOnboardingView.tsx
// AEGIS V6.0 | View 1: Onboarding (8-Digit Code / Live QR + 5-Stage Stepper) (< 350 lines)
// ============================================================================

import React from 'react';
import { QrCode, KeyRound, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { PairingTab } from '../../../pages/serverStatus/pairingModalHelpers.fp';
import type { PairingModalPhase } from '../../../features/whatsapp/pairingMachine.fp';
import { PairingCodeView } from '../../../features/whatsapp/PairingCodeView';
import {
  PairingLoadingView,
  PairingErrorView,
  PairingQrView,
  PairingReadyView,
} from '../../../pages/serverStatus/PairingStepViews';

const STEPPER_STAGES = [
  { key: 'INITIALIZING', label: 'Initializing' },
  { key: 'PAIRING', label: 'Scan QR / Code' },
  { key: 'AUTHENTICATED', label: 'Authenticated' },
  { key: 'SYNCING', label: 'Syncing Chats' },
  { key: 'GRACEFUL_SHUTDOWN', label: 'Handshaking' },
  { key: 'RECONNECT_VERIFY', label: 'Verifying Link' },
  { key: 'READY', label: 'Ready' },
] as const;

export interface PairingOnboardingViewProps {
  readonly activeTab: PairingTab;
  readonly onSelectTab: (tab: PairingTab) => void;
  readonly phase: PairingModalPhase;
  readonly code: string | null;
  readonly qrDataUrl: string | null;
  readonly qrCountdown: number;
  readonly error: string | null;
  readonly retryAfterSeconds: number | null;
  readonly stage: string | null;
  readonly stageMessage: string | null;
  readonly progressPct: number;
  readonly maskedPhone: string;
  readonly onGenerateOrRefresh: () => void;
}

export const PairingOnboardingView: React.FC<PairingOnboardingViewProps> = ({
  activeTab,
  onSelectTab,
  phase,
  code,
  qrDataUrl,
  qrCountdown,
  error,
  retryAfterSeconds,
  stage,
  stageMessage,
  progressPct,
  maskedPhone,
  onGenerateOrRefresh,
}) => {
  const normalizedStage = (stage ?? '').toUpperCase();
  const activeStepIndex = STEPPER_STAGES.findIndex(s => normalizedStage.includes(s.key));
  const showMethodSwitcher = phase === 'CODE_READY' || phase === 'QR_READY';

  return (
    <div className="grid grid-cols-12 items-stretch gap-5">
      {/* Left Column: Method Switcher, 7-Stage Stepper & Refresh Control */}
      <div className="col-span-5 flex min-w-0 flex-col justify-between gap-4">
        <div className="space-y-3.5">
          {showMethodSwitcher && (
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-800/70">
              <button
                type="button"
                onClick={() => onSelectTab('code')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  activeTab === 'code'
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <KeyRound className={`h-3.5 w-3.5 ${activeTab === 'code' ? 'text-red-500' : ''}`} />
                8-Digit Code
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('qr')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  activeTab === 'qr'
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <QrCode className={`h-3.5 w-3.5 ${activeTab === 'qr' ? 'text-red-500' : ''}`} />
                Live QR
              </button>
            </div>
          )}

          {/* Sleek 7-Stage Stepper */}
          <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span>Connection Progress</span>
              <span className="font-mono text-slate-700 dark:text-slate-200">
                {Math.min(100, Math.max(0, progressPct))}%
              </span>
            </div>
            <progress
              value={Math.min(100, Math.max(0, progressPct))}
              max={100}
              className="h-1.5 w-full overflow-hidden rounded-full accent-red-500"
            />
            <div className="grid grid-cols-1 gap-1 pt-0.5">
              {STEPPER_STAGES.map((step, idx) => {
                const isDone = activeStepIndex > idx || phase === 'PAIRED';
                const isCurrent = activeStepIndex === idx && phase !== 'PAIRED';
                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors ${
                      isCurrent
                        ? 'bg-white shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:ring-slate-700/60'
                        : ''
                    }`}
                  >
                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isCurrent
                            ? 'bg-red-500 text-white ring-2 ring-red-500/25'
                            : 'bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="h-3 w-3" /> : idx + 1}
                    </div>
                    <span
                      className={`truncate text-xs font-semibold tracking-tight ${
                        isCurrent
                          ? 'text-slate-900 dark:text-white'
                          : isDone
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {phase !== 'PAIRED' &&
          phase !== 'PREPARING' &&
          phase !== 'SYNCING' &&
          phase !== 'RATE_LIMITED' && (
            <button
              type="button"
              onClick={onGenerateOrRefresh}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Generate New Code
            </button>
          )}
      </div>

      {/* Right Column: Elevated QR / 8-Digit Code / Status Card */}
      <div className="col-span-7 flex min-h-[280px] min-w-0 items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm ring-1 ring-slate-900/5 dark:border-slate-800 dark:bg-slate-950/60 dark:ring-white/5">
        {phase === 'PREPARING' && (
          <PairingLoadingView stage={stage} message={stageMessage} progressPct={progressPct} />
        )}

        {phase === 'CODE_READY' && activeTab === 'code' && code && (
          <PairingCodeView
            phase={phase}
            code={code}
            error={error}
            retryAfterSeconds={retryAfterSeconds}
            onRetry={onGenerateOrRefresh}
          />
        )}

        {phase === 'QR_READY' && activeTab === 'qr' && qrDataUrl && (
          <PairingQrView qrDataUrl={qrDataUrl} qrCountdown={qrCountdown} />
        )}

        {phase === 'SYNCING' && (
          <div
            data-testid="pairing-syncing-view"
            className="flex flex-col items-center justify-center gap-3 py-4 text-center"
          >
            <PairingLoadingView
              stage={stage ?? 'SYNCING'}
              message={stageMessage ?? 'Logging in on WhatsApp...'}
              progressPct={progressPct ?? 85}
            />
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Keep your phone connected
            </p>
          </div>
        )}

        {phase === 'PAIRED' && <PairingReadyView />}

        {(phase === 'FAILED' || phase === 'RATE_LIMITED') && (
          <PairingErrorView
            error={error ?? 'Pairing failed'}
            retryAfterSeconds={retryAfterSeconds}
            onRetry={onGenerateOrRefresh}
          />
        )}

        {phase === 'IDLE' && (
          <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
            <AlertTriangle className="h-6 w-6 text-amber-500" />
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Ready to generate a fresh {activeTab === 'code' ? '8-digit pairing code' : 'QR code'}.
            </p>
            <button
              type="button"
              onClick={onGenerateOrRefresh}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Generate Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
