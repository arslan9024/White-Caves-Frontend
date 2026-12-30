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
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/65 p-4 pt-20 backdrop-blur-sm"
    onClick={e => {
      if (e.target === e.currentTarget && !isActionBusy) onAbortAndClose();
    }}
  >
    <div className="max-h-[calc(100vh-6rem)] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {activeView === 'ONBOARDING' && 'Pair WhatsApp Account'}
              {activeView === 'RECOVERY' && 'Recover WhatsApp Session'}
              {activeView === 'HEALTH' && 'WhatsApp Session Health'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {account.id} ({displayMaskedPhone})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] sm:flex dark:border-slate-800 dark:bg-slate-950"
            data-testid="pairing-live-action-row"
          >
            <span className="max-w-[260px] truncate font-semibold text-slate-700 dark:text-slate-200">
              {stage ?? phase}
              {stageMessage ? ` — ${stageMessage}` : ''}
            </span>
            <span className="shrink-0 text-slate-500 dark:text-slate-400">
              {isActionBusy ? `Working · ${progressPct}%` : `${progressPct}%`}
            </span>
          </div>
          <button
            type="button"
            onClick={onAbortAndClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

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

      <div className="mt-4 flex flex-nowrap items-center justify-between gap-3 overflow-x-auto border-t border-slate-200 pt-4 dark:border-slate-800">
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
