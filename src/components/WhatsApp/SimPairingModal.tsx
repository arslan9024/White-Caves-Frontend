// src/components/whatsapp/SimPairingModal.tsx (< 200 lines | AEG-042 & AEG-056)
import React, { useEffect, useState } from 'react';
import { QrCode, RefreshCw, ShieldAlert, Smartphone } from 'lucide-react';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import { useSimPairing } from '../../features/whatsapp/useSimPairing';
import { WHATSAPP_FLEET_API_ROUTES } from '../../features/whatsapp/whatsappFleetApi.constants';
import { maskWhatsAppPhone } from '../../utils/whatsapp/pairingState.fp';
import { PairingCodePanel } from './PairingCodePanel';

export interface SimPairingModalProps {
  readonly phoneDigits: string;
  readonly phone: string;
  readonly onClose: () => void;
}

export const SimPairingModal: React.FC<SimPairingModalProps> = ({
  phoneDigits,
  phone,
  onClose,
}) => {
  const {
    phase,
    pairingCode,
    remainingSeconds,
    retryAfterSeconds,
    isLoading,
    error,
    isUnderReview,
    qrCode,
    stage,
    stageMessage,
    progressPct,
    requestPairingCode,
  } = useSimPairing(phoneDigits, phone);
  const [forceFreshPair, setForceFreshPair] = useState(true);
  const [method, setMethod] = useState<'code' | 'qr'>('code');
  const [isRecoveringSession, setIsRecoveringSession] = useState(true);
  const [sessionExists, setSessionExists] = useState(false);
  const [recoveryState, setRecoveryState] = useState<'idle' | 'recovering' | 'failed'>('idle');
  const digitsOnly = phone.replace(/\D/g, '');
  const isPlaceholderPhone = digitsOnly.length < 8 || digitsOnly.endsWith('0000');

  useEffect(() => {
    let active = true;
    const checkRecovery = async () => {
      try {
        const res = await executeApiFetch<{ status?: string; sessionExists?: boolean }>({
          url: `${WHATSAPP_FLEET_API_ROUTES.sim(phoneDigits)}/pairing-context`,
          method: 'GET',
          timeoutMs: 5_000,
          maxRetries: 0,
        });
        if (!active) return;
        setSessionExists(Boolean(res?.sessionExists));
        const status = res?.status?.toUpperCase();
        if (status === 'CONNECTED' || status === 'READY' || status === 'ONLINE') {
          onClose();
          return;
        }
      } catch (err) {
        console.warn('[SimPairingModal] Failed to check pairing context', err);
      }
      if (active) {
        setIsRecoveringSession(false);
      }
    };
    void checkRecovery();
    return () => {
      active = false;
    };
  }, [phoneDigits, onClose]);

  const handleMethodChange = (nextMethod: 'code' | 'qr') => {
    setMethod(nextMethod);
    void requestPairingCode(forceFreshPair, nextMethod);
  };

  const handleForceFreshRetry = () => {
    setForceFreshPair(true);
    void requestPairingCode(true, method);
  };

  const handleRecoverSession = async () => {
    setRecoveryState('recovering');
    try {
      const res = await executeApiFetch<{
        data?: { mode?: string; status?: string };
      }>({
        url: WHATSAPP_FLEET_API_ROUTES.fleetReconnect(phoneDigits),
        method: 'POST',
        body: JSON.stringify({ forceNewPairing: false }),
        timeoutMs: 95_000,
        maxRetries: 0,
      });
      const status = res?.data?.status?.toUpperCase();
      if (
        res?.data?.mode === 'RESUME_SAVED_SESSION' ||
        status === 'CONNECTED' ||
        status === 'READY' ||
        status === 'ONLINE' ||
        status === 'PAIRED'
      ) {
        onClose();
        return;
      }
      setRecoveryState('failed');
    } catch (err) {
      console.warn('[SimPairingModal] Failed to recover session', err);
      setRecoveryState('failed');
    }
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
          <div className="my-6 flex flex-col items-center justify-center gap-3 text-center">
            <RefreshCw className="h-6 w-6 animate-spin text-red-500" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Trying to recover session...
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Checking saved WhatsApp Web auth before requesting a new code or QR.
            </p>
          </div>
        ) : (
          <>
            {sessionExists && (
              <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {recoveryState === 'failed'
                    ? 'Recovery not possible — please pair again with 8-Digit Code or QR Code below.'
                    : 'Try recovering saved WhatsApp session first.'}
                </span>
                <button
                  type="button"
                  onClick={() => void handleRecoverSession()}
                  disabled={recoveryState === 'recovering' || isLoading || isUnderReview}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${recoveryState === 'recovering' ? 'animate-spin' : ''}`}
                  />
                  {recoveryState === 'recovering' ? 'Recovering...' : 'Recover First'}
                </button>
              </div>
            )}

            {phase !== 'LOGGING_IN' && phase !== 'READY' && (
              <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => handleMethodChange('code')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    method === 'code'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  8-Digit Code
                </button>
                <button
                  type="button"
                  onClick={() => handleMethodChange('qr')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    method === 'qr'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  QR Code
                </button>
              </div>
            )}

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
              stage={stage}
              stageMessage={stageMessage}
              progressPct={progressPct}
              onRetry={() => requestPairingCode(forceFreshPair, method)}
              onForceFreshRetry={handleForceFreshRetry}
            />

            {phase !== 'LOGGING_IN' &&
              phase !== 'READY' &&
              (method === 'qr' ? (
                <ol className="mb-4 list-inside list-decimal space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <li>Open WhatsApp on your phone &rarr; Linked Devices</li>
                  <li>Tap Link a Device</li>
                  <li>Point your phone camera at the QR code above</li>
                </ol>
              ) : (
                <ol className="mb-4 list-inside list-decimal space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <li>Open WhatsApp on your phone &rarr; Linked Devices</li>
                  <li>Tap Link a Device &rarr; Link with phone number instead</li>
                  <li>Enter the 8-character code above</li>
                </ol>
              ))}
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
