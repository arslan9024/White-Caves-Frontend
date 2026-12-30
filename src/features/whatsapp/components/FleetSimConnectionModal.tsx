/**
 * FleetSimConnectionModal.tsx — Unified tabbed modal combining SIM Reconnect
 * and Device Pairing (QR / Pairing Code) into a single dialog.
 * AEG-042 (<350 lines) | AEG-047 (Strict TypeScript)
 */

import React, { useEffect, useState } from 'react';
import { QrCode, RefreshCw, X } from 'lucide-react';
import type { FleetSim } from '../types/fleet.types';
import type { ReconnectResult } from './FleetReconnectModal';
import { FleetReconnectModal } from './FleetReconnectModal';
import { TuiWhatsAppPairingModal } from '../../../pages/serverStatus/TuiWhatsAppPairingModal';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';

export type ConnectionModalTab = 'reconnect' | 'pair';
export type TuiPairingAccount = NonNullable<
  React.ComponentProps<typeof TuiWhatsAppPairingModal>['account']
>;

export interface FleetSimConnectionModalProps {
  readonly reconnectSim: FleetSim | null;
  readonly pairingAccount: TuiPairingAccount | null;
  readonly onCloseReconnect: () => void;
  readonly onClosePairing: () => void;
  readonly onReconnect: (phoneDigits: string) => Promise<ReconnectResult>;
  readonly onPaired: () => void | Promise<void>;
}

export const FleetSimConnectionModal: React.FC<FleetSimConnectionModalProps> = ({
  reconnectSim,
  pairingAccount,
  onCloseReconnect,
  onClosePairing,
  onReconnect,
  onPaired,
}) => {
  const [activeTab, setActiveTab] = useState<ConnectionModalTab>(
    pairingAccount ? 'pair' : 'reconnect'
  );

  useEffect(() => {
    if (pairingAccount) setActiveTab('pair');
    else if (reconnectSim) setActiveTab('reconnect');
  }, [pairingAccount, reconnectSim]);

  if (!reconnectSim && !pairingAccount) return null;

  const displayLabel = pairingAccount?.label ?? reconnectSim?.label ?? 'WhatsApp SIM';
  const displayPhone =
    reconnectSim?.maskedPhone ??
    (reconnectSim ? maskPhoneDigitsForDisplay(reconnectSim.phoneDigits) : '');

  const handleClose = () => {
    if (reconnectSim) onCloseReconnect();
    if (pairingAccount) onClosePairing();
  };

  if (activeTab === 'pair' && pairingAccount) {
    return (
      <TuiWhatsAppPairingModal account={pairingAccount} onClose={handleClose} onPaired={onPaired} />
    );
  }

  if (activeTab === 'reconnect' && reconnectSim && !pairingAccount) {
    return (
      <FleetReconnectModal sim={reconnectSim} onClose={handleClose} onReconnect={onReconnect} />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Connect ${displayLabel}`}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {displayLabel}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{displayPhone}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close connection modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('reconnect')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'reconnect'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reconnect
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pair')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'pair'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            Pair / Link Device
          </button>
        </div>
      </div>
    </div>
  );
};
