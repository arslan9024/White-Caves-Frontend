// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx (< 350 lines | AEG-042, AEG-043-P)
import React from 'react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { useWhatsAppPairing } from './useWhatsAppPairing';
import { usePairingModalActions } from './usePairingModalActions';
import {
  resolvePairingModalState,
  resolveModalFooterActions,
  type PairingModalView,
} from '../../utils/pairingModalResolver.fp';
import { TuiWhatsAppPairingModalView } from './TuiWhatsAppPairingModalView';

export interface TuiWhatsAppPairingModalProps {
  readonly account: WhatsAppFleetAccount | null;
  readonly mode?: 'docked' | 'drawer';
  readonly onClose: () => void;
  readonly onPaired?: () => void;
  readonly onSimUpdated?: (sim: WhatsAppFleetAccount) => void;
}

export const TuiWhatsAppPairingModal: React.FC<TuiWhatsAppPairingModalProps> = ({
  account,
  mode = 'drawer',
  onClose,
  onPaired,
  onSimUpdated,
}) => {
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
  } = useWhatsAppPairing(
    account,
    onClose,
    onPaired,
    !resolvedState || resolvedState.view === 'ONBOARDING'
  );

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

  const activeView: PairingModalView = viewOverride ?? resolvedState?.view ?? 'ONBOARDING';
  const isCompleted = phase === 'PAIRED';
  const footerActions = resolveModalFooterActions(activeView, activeStage, isCompleted);

  if (!account) return null;

  const displayMaskedPhone = account.phone.includes('***') ? account.phone : maskedPhone;

  return (
    <TuiWhatsAppPairingModalView
      account={account}
      mode={mode}
      activeView={activeView}
      displayMaskedPhone={displayMaskedPhone}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      phase={phase}
      code={code}
      qrDataUrl={qrDataUrl}
      qrCountdown={qrCountdown}
      error={error}
      recoveryError={recoveryError}
      retryAfterSeconds={retryAfterSeconds}
      stage={stage}
      stageMessage={stageMessage}
      progressPct={progressPct}
      heartbeatAgeMs={resolvedState?.heartbeatAgeMs ?? null}
      pingStatus={pingStatus}
      isActionBusy={isActionBusy}
      footerActions={footerActions}
      onGenerateOrRefresh={retry}
      onResumeSession={handleResumeSession}
      onForceRepair={handleForceRepair}
      onSendTestPing={() => void handleSendTestPing()}
      onDisconnectSession={() => void handleRejectUnlink()}
      onAbortAndClose={() => void handleAbortAndClose()}
      onConfirmSync={handleConfirmSync}
      onRejectUnlink={() => void handleRejectUnlink()}
    />
  );
};
