import React, { useCallback, useEffect, useState } from 'react';
import { QrCode, RotateCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { getApiUrl } from '../../../config/constants';

export interface LindaSessionQrPanelProps {
  onStatusChange?: (status: 'Connected' | 'Reconnecting' | 'Token Expiring') => void;
}

interface QrPayload {
  qr?: string | null;
  qrCode?: string | null;
  qrDataUrl?: string | null;
  status?: string;
  connected?: boolean;
  ready?: boolean;
}

export const LindaSessionQrPanel: React.FC<LindaSessionQrPanelProps> = ({ onStatusChange }) => {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>('Checking session...');
  const [isConnected, setIsConnected] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [pollingActive, setPollingActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchQrState = useCallback(async () => {
    try {
      const res = await fetch(getApiUrl('linda/qr'), {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        setStatusText('Session offline');
        setIsConnected(false);
        return;
      }
      const data = (await res.json()) as QrPayload;
      const connected = Boolean(data.connected || data.ready || data.status === 'ready');
      setIsConnected(connected);

      if (connected) {
        setQrUrl(null);
        setStatusText('WhatsApp Linked & Ready');
        setPollingActive(false);
        onStatusChange?.('Connected');
        return;
      }

      const nextQr = data.qrDataUrl ?? data.qrCode ?? data.qr ?? null;
      setQrUrl(nextQr);
      setStatusText(nextQr ? 'Scan QR in WhatsApp Linked Devices' : 'Waiting for QR code...');
      onStatusChange?.('Reconnecting');
    } catch {
      setStatusText('Unable to reach Linda session');
    }
  }, [onStatusChange]);

  useEffect(() => {
    void fetchQrState();
    if (!pollingActive) return;

    const timer = window.setInterval(() => {
      void fetchQrState();
    }, 5_000);

    return () => window.clearInterval(timer);
  }, [fetchQrState, pollingActive]);

  const handleRestartSession = async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    setErrorMsg(null);
    setStatusText('Restarting Linda session...');
    onStatusChange?.('Reconnecting');

    try {
      let res = await fetch(getApiUrl('linda/session/restart'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({}),
      });

      if (res.status === 404) {
        res = await fetch(getApiUrl('linda/restart'), {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({}),
        });
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setIsConnected(false);
      setPollingActive(true);
      await fetchQrState();
    } catch {
      setErrorMsg('Restart request failed — check server connectivity');
    } finally {
      setIsRestarting(false);
    }
  };

  return (
    <div
      data-testid="linda-session-qr-panel"
      className="p-3 border-b border-[var(--border-subtle)] bg-[#0F172A] text-white space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {isConnected ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <QrCode className="w-4 h-4 text-[#EF4444]" />
          )}
          <span>{statusText}</span>
        </div>

        <button
          type="button"
          data-testid="linda-restart-session-btn"
          onClick={() => void handleRestartSession()}
          disabled={isRestarting}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#EF4444] text-white hover:bg-red-600 disabled:opacity-60 cursor-pointer"
        >
          <RotateCw className={`w-3.5 h-3.5 ${isRestarting ? 'animate-spin' : ''}`} />
          <span>{isRestarting ? 'Restarting...' : 'Restart Linda Session'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-1.5 text-[11px] text-red-300">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!isConnected && qrUrl && (
        <div className="flex flex-col items-center gap-1.5 pt-1">
          <div className="bg-white p-2 rounded-lg shadow">
            <img
              data-testid="linda-live-qr-img"
              src={qrUrl}
              alt="Linda WhatsApp Live QR Code"
              className="w-44 h-44 block"
            />
          </div>
          <span className="text-[10px] text-slate-300">
            Open WhatsApp → Linked Devices → Link a Device
          </span>
        </div>
      )}
    </div>
  );
};

export default LindaSessionQrPanel;
