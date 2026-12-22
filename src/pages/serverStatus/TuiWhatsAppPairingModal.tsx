// src/pages/serverStatus/TuiWhatsAppPairingModal.tsx (< 350 lines | AEG-042, AEG-043-P)
import React from 'react';
import { QrCode, KeyRound, RefreshCw, X, RotateCcw } from 'lucide-react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { useWhatsAppPairing } from './useWhatsAppPairing';
import { PairingCodeView } from '../../features/whatsapp/PairingCodeView';
import {
  PairingLoadingView,
  PairingErrorView,
  PairingQrView,
  PairingReadyView,
} from './PairingStepViews';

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
    mode,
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

  if (!account) return null;

  const isPreparing = phase === 'PREPARING';
  const displayMaskedPhone = account.phone.includes('***') ? account.phone : maskedPhone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Pair WhatsApp Account
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {account.id} ({displayMaskedPhone})
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close pairing modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
          <button
            type="button"
            onClick={() => setMode('pair')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'pair'
                ? 'bg-red-500 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <KeyRound className="h-4 w-4" /> Pair Device
          </button>
          <button
            type="button"
            onClick={() => setMode('recover')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'recover'
                ? 'bg-red-500 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <RotateCcw className="h-4 w-4" /> Recover Session
          </button>
        </div>

        {mode === 'pair' && (
          <div className="mt-2 flex gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-xs font-semibold transition ${
                activeTab === 'code'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" /> 8-Digit Phone Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-xs font-semibold transition ${
                activeTab === 'qr'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <QrCode className="h-3.5 w-3.5" /> Live QR
            </button>
          </div>
        )}

        <div className="mt-4 min-h-[280px] rounded-xl border border-slate-200 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-slate-950/60">
          {phase === 'PAIRED' ? (
            <PairingReadyView />
          ) : mode === 'recover' ? (
            isPreparing ? (
              <PairingLoadingView
                message={stageMessage || 'Attempting to recover saved WhatsApp session...'}
                stage={stage}
                progressPct={progressPct}
              />
            ) : error ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <p className="rounded-md bg-red-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-red-600 dark:text-red-400">
                  ERR_SESSION_UNRECOVERABLE
                </p>
                <p className="max-w-xs text-xs text-slate-600 dark:text-slate-300">
                  Recovery from saved session is not possible because this number needs fresh
                  pairing.
                </p>
                <p className="max-w-xs text-[11px] text-red-600 dark:text-red-400">{error}</p>
                <button
                  type="button"
                  onClick={() => setMode('pair')}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
                >
                  <KeyRound className="h-3.5 w-3.5" /> Pair Again
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-4">
                <p className="max-w-xs text-xs text-slate-600 dark:text-slate-300">
                  Attempt to restore the saved WhatsApp session for this device before starting a
                  fresh pairing.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={retry}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Recover Saved Session
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('pair')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Pair Again
                  </button>
                </div>
              </div>
            )
          ) : activeTab === 'code' ? (
            <PairingCodeView
              phase={phase}
              code={code}
              error={error}
              retryAfterSeconds={retryAfterSeconds}
              onRetry={retry}
            />
          ) : isPreparing ? (
            <PairingLoadingView
              message={stageMessage || 'Initializing WhatsApp Web QR handshake...'}
              stage={stage}
              progressPct={progressPct}
            />
          ) : error ? (
            <PairingErrorView error={error} onRetry={retry} retryAfterSeconds={retryAfterSeconds} />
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
            disabled={Boolean(retryAfterSeconds && retryAfterSeconds > 0)}
            className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPreparing ? 'animate-spin' : ''}`} />
            {mode === 'recover'
              ? 'Retry Recovery'
              : activeTab === 'code'
                ? 'Generate New Code'
                : 'Refresh QR'}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
