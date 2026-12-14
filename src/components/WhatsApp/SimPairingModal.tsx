// src/components/whatsapp/SimPairingModal.tsx (< 200 lines | AEG-042 & AEG-056)
import React, { useState } from 'react';
import { RefreshCw, ShieldAlert, Smartphone } from 'lucide-react';
import { useSimPairing } from '../../features/whatsapp/useSimPairing';
import { maskWhatsAppPhone } from '../../utils/whatsapp/pairingState.fp';
import { PairingCodePanel } from './PairingCodePanel';

export interface SimPairingModalProps {
  readonly simId: string;
  readonly phone: string;
  readonly onClose: () => void;
}

export const SimPairingModal: React.FC<SimPairingModalProps> = ({ simId, phone, onClose }) => {
  const {
    phase,
    pairingCode,
    remainingSeconds,
    retryAfterSeconds,
    isLoading,
    error,
    isUnderReview,
    requestPairingCode,
  } = useSimPairing(simId, phone);
  const [forceFreshPair, setForceFreshPair] = useState(true);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-red-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Pair WhatsApp SIM ({maskWhatsAppPhone(phone)})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            Close
          </button>
        </div>

        {isUnderReview && (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <PairingCodePanel
          phase={phase}
          code={pairingCode}
          remainingSeconds={remainingSeconds}
          retryAfterSeconds={retryAfterSeconds}
          error={error}
          onRetry={() => requestPairingCode(forceFreshPair, 'code')}
        />

        <ol className="mb-4 list-inside list-decimal space-y-1 text-xs text-slate-600 dark:text-slate-400">
          <li>Open WhatsApp on your phone &rarr; Linked Devices</li>
          <li>Tap Link a Device &rarr; Link with phone number instead</li>
          <li>Enter the 8-character code above</li>
        </ol>

        <label className="mb-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={forceFreshPair}
            onChange={e => setForceFreshPair(e.target.checked)}
          />
          Force Fresh Pair (clear stale Chromium locks)
        </label>

        <button
          type="button"
          disabled={isLoading || retryAfterSeconds > 0 || isUnderReview}
          onClick={() => requestPairingCode(forceFreshPair, 'code')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {retryAfterSeconds > 0
            ? `Retry in ${retryAfterSeconds}s`
            : 'Request 8-Digit Pairing Code'}
        </button>
      </div>
    </div>
  );
};
