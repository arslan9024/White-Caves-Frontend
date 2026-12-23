// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx (< 350 lines | AEG-042, AEG-043-P)
import React from 'react';
import { X } from 'lucide-react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { useWhatsAppPairing } from './useWhatsAppPairing';
import { usePairingModalActions } from './usePairingModalActions';
import {
  resolvePairingModalState,
  resolveModalFooterActions,
  type PairingModalView,
} from '../../utils/pairingModalResolver.fp';
import { PairingOnboardingView } from '../../components/WhatsApp/pairing/PairingOnboardingView';
import { PairingRecoveryView } from '../../components/WhatsApp/pairing/PairingRecoveryView';
import { PairingHealthView } from '../../components/WhatsApp/pairing/PairingHealthView';
import { PairingModalFooter } from '../../components/WhatsApp/pairing/PairingModalFooter';

interface TuiWhatsAppPairingModalProps {
  readonly account: WhatsAppFleetAccount | null;
  readonly onClose: () => void;
  readonly onPaired?: () => void;
  readonly onSimUpdated?: (sim: WhatsAppFleetAccount) => void;
}

export const TuiWhatsAppPairingModal: React.FC<TuiWhatsAppPairingModalProps> = ({
  account,
  onClose,
  onPaired,
  onSimUpdated,
}) => {
  const {
    phase,
    setMode,
    activeTab,
    setActiveTab,
    code,
    qrDataUrl,
    qrCountdown,
    error,
    retryAfterSeconds,
    stage,
    stageMessage,
    progressPct,
    maskedPhone,
    retry,
    handleClose,
  } = useWhatsAppPairing(account, onClose, onPaired);

  const activeStage = stage ?? phase;
  const {
    viewOverride,
    isActionBusy,
    recoveryError,
    pingStatus,
    handleAbortAndClose,
    handleRejectUnlink,
    handleConfirmSync,
    handleForceRepair,
    handleResumeSession,
    handleSendTestPing,
  } = usePairingModalActions({
    account,
    activeStage,
    setMode,
    retry,
    handleClose,
    onPaired,
    onSimUpdated,
  });

  const resolvedState = account
    ? resolvePairingModalState({
        status: account.status,
        lastHeartbeatAt: account.lastHeartbeatMs ?? null,
        sessionExists:
          account.status === 'ONLINE' ||
          account.status === 'PAIRED' ||
          String(account.status).toUpperCase() === 'DISCONNECTED',
        deviceLinked: account.status === 'ONLINE',
      })
    : null;

  const activeView: PairingModalView = viewOverride ?? resolvedState?.view ?? 'ONBOARDING';
  const isCompleted = phase === 'PAIRED';
  const footerActions = resolveModalFooterActions(activeView, activeStage, isCompleted);

  if (!account) return null;

  const displayMaskedPhone = account.phone.includes('***') ? account.phone : maskedPhone;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) void handleAbortAndClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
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
          <button
            type="button"
            onClick={() => void handleAbortAndClose()}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {activeView === 'ONBOARDING' && (
          <PairingOnboardingView
            activeTab={activeTab}
            onSelectTab={setActiveTab}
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
            onGenerateOrRefresh={retry}
          />
        )}

        {activeView === 'RECOVERY' && (
          <PairingRecoveryView
            status={account.status}
            heartbeatAgeMs={resolvedState?.heartbeatAgeMs ?? null}
            error={recoveryError ?? error}
            isBusy={isActionBusy || phase === 'PREPARING'}
            onResumeSession={handleResumeSession}
            onForceRepair={handleForceRepair}
          />
        )}

        {activeView === 'HEALTH' && (
          <PairingHealthView
            status={account.status}
            maskedPhone={displayMaskedPhone}
            heartbeatAgeMs={resolvedState?.heartbeatAgeMs ?? null}
            pingStatus={pingStatus}
            isBusy={isActionBusy}
            onSendTestPing={() => void handleSendTestPing()}
            onDisconnectSession={() => void handleRejectUnlink()}
            onRepairDevice={handleForceRepair}
          />
        )}

        <PairingModalFooter
          actions={footerActions}
          isBusy={isActionBusy}
          onCancelAbort={() => void handleAbortAndClose()}
          onConfirmSync={handleConfirmSync}
          onRejectUnlink={() => void handleRejectUnlink()}
          onClose={() => void handleAbortAndClose()}
        />
      </div>
    </div>
  );
};
