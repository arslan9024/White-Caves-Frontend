// src/pages/serverStatus/TuiWhatsAppPairingModalView.tsx (< 350 lines | AEG-042)
import React from 'react';
import { X } from 'lucide-react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import type { PairingModalPhase } from '../../features/whatsapp/pairingMachine.fp';
import type { PairingTab } from './pairingModalHelpers.fp';
import type { ModalFooterAction, PairingModalView } from '../../utils/pairingModalResolver.fp';
import { PairingOnboardingView } from '../../components/WhatsApp/pairing/PairingOnboardingView';
import { PairingRecoveryView } from '../../components/WhatsApp/pairing/PairingRecoveryView';
import { PairingHealthView } from '../../components/WhatsApp/pairing/PairingHealthView';
import { PairingModalFooter } from '../../components/WhatsApp/pairing/PairingModalFooter';
import { SimCrudInlineForm } from '../../components/WhatsApp/pairing/SimCrudInlineForm';

export interface TuiWhatsAppPairingModalViewProps {
  readonly account: WhatsAppFleetAccount;
  readonly activeView: PairingModalView;
  readonly displayMaskedPhone: string;
  readonly activeTab: PairingTab;
  readonly onSelectTab: (tab: PairingTab) => void;
  readonly phase: PairingModalPhase;
  readonly code: string | null;
  readonly qrDataUrl: string | null;
  readonly qrCountdown: number;
  readonly error: string | null;
  readonly recoveryError: string | null;
  readonly retryAfterSeconds: number | null;
  readonly stage: string | null;
  readonly stageMessage: string | null;
  readonly progressPct: number;
  readonly heartbeatAgeMs: number | null;
  readonly pingStatus: string | null;
  readonly isActionBusy: boolean;
  readonly footerActions: readonly ModalFooterAction[];
  readonly onGenerateOrRefresh: () => void;
  readonly onResumeSession: () => void;
  readonly onForceRepair: () => void;
  readonly onSendTestPing: () => void;
  readonly onDisconnectSession: () => void;
  readonly onAbortAndClose: () => void;
  readonly onConfirmSync: () => void;
  readonly onRejectUnlink: () => void;
}

export const TuiWhatsAppPairingModalView: React.FC<TuiWhatsAppPairingModalViewProps> = ({
  account,
  activeView,
  displayMaskedPhone,
  activeTab,
  onSelectTab,
  phase,
  code,
  qrDataUrl,
  qrCountdown,
  error,
  recoveryError,
  retryAfterSeconds,
  stage,
  stageMessage,
  progressPct,
  heartbeatAgeMs,
  pingStatus,
  isActionBusy,
  footerActions,
  onGenerateOrRefresh,
  onResumeSession,
  onForceRepair,
  onSendTestPing,
  onDisconnectSession,
  onAbortAndClose,
  onConfirmSync,
  onRejectUnlink,
}) => (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 p-4 pt-20 backdrop-blur-md"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pairing-modal-title"
    tabIndex={-1}
    onKeyDown={e => {
      if (e.key === 'Escape' && !isActionBusy) onAbortAndClose();
    }}
    onClick={e => {
      if (e.target === e.currentTarget && !isActionBusy) onAbortAndClose();
    }}
  >
    <div className="max-h-[calc(100vh-6rem)] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-2xl ring-1 ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:ring-white/10">
      {/* Top Brand Accent */}
      <div className="h-1 w-full bg-gradient-to-r from-red-500 via-red-600 to-slate-900" />

      {/* Modal Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold tracking-wider text-white shadow-sm dark:bg-red-500">
            WA
          </div>
          <div>
            <h3
              id="pairing-modal-title"
              className="text-base font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {activeView === 'ONBOARDING' && 'Pair WhatsApp Account'}
              {activeView === 'RECOVERY' && 'Recover WhatsApp Session'}
              {activeView === 'HEALTH' && 'WhatsApp Session Health'}
            </h3>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {account.id} · {displayMaskedPhone}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1 font-mono text-[11px] shadow-xs sm:flex dark:border-slate-800 dark:bg-slate-950"
            data-testid="pairing-live-action-row"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isActionBusy ? 'animate-pulse bg-red-500' : 'bg-emerald-500'
              }`}
            />
            <span className="max-w-[240px] truncate font-semibold text-slate-700 dark:text-slate-200">
              {stage ?? phase}
              {stageMessage ? ` — ${stageMessage}` : ''}
            </span>
            <span className="shrink-0 rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {isActionBusy ? `Working · ${progressPct}%` : `${progressPct}%`}
            </span>
          </div>
          <button
            type="button"
            onClick={onAbortAndClose}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Live Stage Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50 px-6 py-2 font-mono text-[11px] sm:hidden dark:border-slate-800 dark:bg-slate-950">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isActionBusy ? 'animate-pulse bg-red-500' : 'bg-emerald-500'
            }`}
          />
          <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
            {stage ?? phase}
            {stageMessage ? ` — ${stageMessage}` : ''}
          </span>
        </div>
        <span className="shrink-0 rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {progressPct}%
        </span>
      </div>

      {/* Modal Body */}
      <div className="p-6">
        {activeView === 'ONBOARDING' && (
          <PairingOnboardingView
            activeTab={activeTab}
            onSelectTab={onSelectTab}
            phase={phase}
            code={code}
            qrDataUrl={qrDataUrl}
            qrCountdown={qrCountdown}
            error={error}
            retryAfterSeconds={retryAfterSeconds}
            stage={stage}
            stageMessage={stageMessage}
            progressPct={progressPct}
            maskedPhone={displayMaskedPhone}
            onGenerateOrRefresh={onGenerateOrRefresh}
          />
        )}

        {activeView === 'RECOVERY' && (
          <PairingRecoveryView
            status={account.status}
            heartbeatAgeMs={heartbeatAgeMs}
            error={recoveryError ?? error}
            isBusy={isActionBusy || phase === 'PREPARING'}
            onResumeSession={onResumeSession}
            onForceRepair={onForceRepair}
          />
        )}

        {activeView === 'HEALTH' && (
          <PairingHealthView
            status={account.status}
            maskedPhone={displayMaskedPhone}
            heartbeatAgeMs={heartbeatAgeMs}
            pingStatus={pingStatus}
            isBusy={isActionBusy}
            onSendTestPing={onSendTestPing}
            onDisconnectSession={onDisconnectSession}
            onRepairDevice={onForceRepair}
          />
        )}
      </div>

      {/* Modal Footer */}
      <div className="flex flex-nowrap items-center justify-between gap-3 overflow-x-auto border-t border-slate-200/80 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-950/50">
        <SimCrudInlineForm />
        <PairingModalFooter
          actions={footerActions}
          isBusy={isActionBusy}
          onCancelAbort={onAbortAndClose}
          onConfirmSync={onConfirmSync}
          onRejectUnlink={onRejectUnlink}
          onClose={onAbortAndClose}
        />
      </div>
    </div>
  </div>
);
