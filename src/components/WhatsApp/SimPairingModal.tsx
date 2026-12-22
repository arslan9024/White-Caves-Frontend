// src/components/whatsapp/SimPairingModal.tsx (< 200 lines | AEG-042 & AEG-056)
import React, { useState } from 'react';
import { RefreshCw, ShieldAlert, Smartphone } from 'lucide-react';
import { useSimPairing } from '../../features/whatsapp/useSimPairing';
import {
  PairingInstructions,
  PairingMethodTabs,
  RecoverySpinnerView,
  isPlaceholderSimPhone,
  useRecoveryCheck,
} from './pairing';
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
    qrCode,
    requestPairingCode,
  } = useSimPairing(simId, phone);
  const [forceFreshPair, setForceFreshPair] = useState(true);
  const [method, setMethod] = useState<'code' | 'qr'>('code');
  const { isRecoveringSession, recoveryFailed, triggerRecovery } = useRecoveryCheck(simId, onClose);
  const isPlaceholderPhone = isPlaceholderSimPhone(phone);

  const handleMethodChange = (nextMethod: 'code' | 'qr') => {
    setMethod(nextMethod);
    void requestPairingCode(forceFreshPair, nextMethod);
  };

  const handleForceFreshRetry = () => {
    setForceFreshPair(true);
    void requestPairingCode(true, method);
  };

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

        {isRecoveringSession ? (
          <RecoverySpinnerView />
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {recoveryFailed
                  ? 'No active session recovered. Pair below or retry.'
                  : 'Try resuming saved WhatsApp Web session first.'}
              </span>
              <button
                type="button"
                onClick={() => void triggerRecovery()}
                disabled={isLoading || isUnderReview}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                <RefreshCw className="h-3 w-3" />
                Recover Session
              </button>
            </div>

            <PairingMethodTabs method={method} onChange={handleMethodChange} />

            {isPlaceholderPhone && method === 'code' && (
              <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                <span>
                  Placeholder phone ({maskWhatsAppPhone(phone)}) detected. Use QR Code or update the
                  SIM number.
                </span>
                <button
                  type="button"
                  onClick={() => handleMethodChange('qr')}
                  className="shrink-0 rounded bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                >
                  Use QR
                </button>
              </div>
            )}

            <PairingCodePanel
              phase={phase}
              code={pairingCode}
              qrCode={qrCode}
              remainingSeconds={remainingSeconds}
              retryAfterSeconds={retryAfterSeconds}
              error={error}
              onRetry={() => requestPairingCode(forceFreshPair, method)}
              onForceFreshRetry={handleForceFreshRetry}
            />

            <PairingInstructions method={method} />
          </>
        )}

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
          onClick={() => requestPairingCode(forceFreshPair, method)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {retryAfterSeconds > 0
            ? `Retry in ${retryAfterSeconds}s`
            : method === 'qr'
              ? 'Refresh QR Code'
              : 'Request 8-Digit Pairing Code'}
        </button>
      </div>
    </div>
  );
};
