// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx (< 350 lines | AEG-042, AEG-043-P)
import React from 'react';
import { QrCode, KeyRound, RefreshCw, X } from 'lucide-react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { useWhatsAppPairing } from './useWhatsAppPairing';
import { PairingCodeView } from '../../features/whatsapp/PairingCodeView';
import { PairingLoadingView, PairingErrorView, PairingQrView } from './PairingStepViews';

interface TuiWhatsAppPairingModalProps {
  readonly account: WhatsAppFleetAccount | null;
  readonly onClose: () => void;
  readonly onPaired?: () => void;
}

export const TuiWhatsAppPairingModal: React.FC<TuiWhatsAppPairingModalProps> = ({
  account,
  onClose,
  onPaired,
}) => {
  const {
    phase,
    activeTab,
    setActiveTab,
    code,
    qrDataUrl,
    qrCountdown,
    error,
    retryAfterSeconds,
    maskedPhone,
    retry,
    handleClose,
  } = useWhatsAppPairing(account, onClose, onPaired);

  if (!account) return null;

  const isPreparing = phase === 'PREPARING';
  const displayMaskedPhone = account.phone.includes('***') ? account.phone : maskedPhone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white">Pair WhatsApp Account</h3>
            <p className="text-xs text-slate-400">
              {account.id} ({displayMaskedPhone})
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex gap-2 rounded-xl bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              activeTab === 'code' ? 'bg-red-500 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <KeyRound className="h-4 w-4" /> 8-Digit Phone Code
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('qr')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              activeTab === 'qr' ? 'bg-red-500 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <QrCode className="h-4 w-4" /> Live QR
          </button>
        </div>

        <div className="mt-5 min-h-[220px] rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
          {activeTab === 'code' ? (
            <PairingCodeView
              phase={phase}
              code={code}
              error={error}
              retryAfterSeconds={retryAfterSeconds}
              onRetry={retry}
            />
          ) : isPreparing ? (
            <PairingLoadingView message="Initializing WhatsApp Web QR handshake..." />
          ) : error ? (
            <PairingErrorView error={error} onRetry={retry} />
          ) : qrDataUrl ? (
            <PairingQrView qrDataUrl={qrDataUrl} qrCountdown={qrCountdown} />
          ) : (
            <p className="py-12 text-xs text-slate-400">
              Click Refresh QR to generate a new session.
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={retry}
            disabled={isPreparing}
            className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPreparing ? 'animate-spin' : ''}`} />
            {activeTab === 'code' ? 'Generate New Code' : 'Refresh QR'}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
