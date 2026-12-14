// src/components/whatsapp/SimPairingModal.tsx (< 200 lines | AEG-042 & AEG-056)
import React, { useState } from 'react';
import { Copy, Check, RefreshCw, ShieldAlert, Smartphone } from 'lucide-react';
import { useSimPairing } from '../../features/whatsapp/useSimPairing';
import { formatPairingCodeDisplay, maskFleetPhone } from '../../features/whatsapp/pairingUi.fp';

export interface SimPairingModalProps {
  readonly simId: string;
  readonly phone: string;
  readonly onClose: () => void;
}

export const SimPairingModal: React.FC<SimPairingModalProps> = ({ simId, phone, onClose }) => {
  const {
    pairingCode,
    remainingSeconds,
    retryAfterSeconds,
    isLoading,
    error,
    isUnderReview,
    requestPairingCode,
  } = useSimPairing(simId);
  const [forceFreshPair, setForceFreshPair] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!pairingCode) return;
    await navigator.clipboard.writeText(pairingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-red-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Pair WhatsApp SIM ({maskFleetPhone(phone)})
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

        {error && !isUnderReview && (
          <div className="mb-3 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {pairingCode && (
          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-950">
            <div className="font-mono text-2xl font-bold tracking-widest text-slate-900 dark:text-white">
              {formatPairingCodeDisplay(pairingCode)}
            </div>
            <div className="mt-1 text-xs text-slate-500">Expires in {remainingSeconds}s</div>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-2 inline-flex items-center gap-1 rounded bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        )}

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
          onClick={() => requestPairingCode(forceFreshPair)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {retryAfterSeconds > 0 ? `Retry in ${retryAfterSeconds}s` : 'Request Pairing Code'}
        </button>
      </div>
    </div>
  );
};
