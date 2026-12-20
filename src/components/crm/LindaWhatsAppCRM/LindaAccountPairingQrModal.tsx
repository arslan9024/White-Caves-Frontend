import React, { memo, useCallback, useEffect, useState } from 'react';
import { QrCode, RefreshCw, RotateCcw, Smartphone, X } from 'lucide-react';
import { apiClient } from '../../../utils/apiClient';
import { CANONICAL_PORTS } from '../../../../shared/contracts/ports.constants';

interface PairingModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  phone?: string;
}

export const LindaAccountPairingQrModal = memo<PairingModalProps>(
  ({ isOpen, onClose, phone = '+971505760056' }) => {
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [pairCode, setPairCode] = useState<string | null>(null);
    const [statusMsg, setStatusMsg] = useState<string>('Ready to initialize WhatsApp session');
    const [isConnected, setIsConnected] = useState(false);
    const [busy, setBusy] = useState(false);

    const encodedPhone = encodeURIComponent(phone);

    const fetchQr = useCallback(async () => {
      try {
        const res = (await apiClient.get(`/linda/pool/${encodedPhone}/qr`)) as {
          data?: {
            qrCode?: string | null;
            isConnected?: boolean;
            message?: string;
            status?: string;
          };
        };
        const d = res?.data;
        if (d?.isConnected) {
          setIsConnected(true);
          setQrDataUrl(null);
          setStatusMsg('Connected & hardware-linked!');
        } else if (d?.qrCode) {
          setIsConnected(false);
          setQrDataUrl(d.qrCode);
          setStatusMsg('Scan QR in WhatsApp → Linked Devices');
        } else {
          setStatusMsg(d?.message || 'Click Connect Line to generate QR');
        }
      } catch {
        setStatusMsg(`Unable to query QR — verify server :${CANONICAL_PORTS.server}`);
      }
    }, [encodedPhone]);

    const handleConnect = useCallback(async () => {
      setBusy(true);
      setStatusMsg('Starting LocalAuth browser session...');
      try {
        await apiClient.post(`/linda/pool/${encodedPhone}/connect`, {});
        setTimeout(() => void fetchQr(), 2500);
      } catch {
        setStatusMsg('Failed to start pairing session');
      } finally {
        setBusy(false);
      }
    }, [encodedPhone, fetchQr]);

    const handlePairCode = useCallback(async () => {
      setBusy(true);
      setStatusMsg('Requesting 8-digit phone pairing code...');
      try {
        const res = (await apiClient.post(`/linda/pool/${encodedPhone}/pair-code`, {})) as {
          data?: { pairingCode?: string; instructions?: string };
        };
        if (res?.data?.pairingCode) {
          setPairCode(res.data.pairingCode);
          setStatusMsg(res.data.instructions || 'Enter code in WhatsApp → Linked Devices');
        }
      } catch {
        setStatusMsg('Pairing code unavailable — connect first or use QR');
      } finally {
        setBusy(false);
      }
    }, [encodedPhone]);

    const handleResetLockfile = useCallback(async () => {
      setBusy(true);
      setStatusMsg('Clearing stale Chromium SingletonLock & reconnecting...');
      try {
        await apiClient.post(`/linda/pool/${encodedPhone}/reset-lockfile`, {});
        await apiClient.post(`/linda/pool/${encodedPhone}/connect`, {});
        setTimeout(() => void fetchQr(), 2500);
      } catch {
        setStatusMsg(`Lockfile reset failed — verify server :${CANONICAL_PORTS.server}`);
      } finally {
        setBusy(false);
      }
    }, [encodedPhone, fetchQr]);

    useEffect(() => {
      if (!isOpen) return;
      setPairCode(null);
      void fetchQr();
      const poll = setInterval(() => void fetchQr(), 4000);
      return () => clearInterval(poll);
    }, [isOpen, fetchQr]);

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center">
        <div className="bg-slate-900 p-5 rounded-[14px] border border-slate-700 text-center text-white w-[340px] max-w-[92vw]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[13px] font-bold">Pair SIM {phone}</span>
            <button
              onClick={onClose}
              className="bg-transparent border-0 text-slate-400 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
          <div className="bg-white p-3.5 rounded-[10px] inline-flex items-center justify-center min-w-[188px] min-h-[188px] mb-3">
            {isConnected ? (
              <span className="text-green-600 font-bold text-sm">✓ Linked & Online</span>
            ) : qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`WhatsApp QR for ${phone}`}
                className="w-[180px] h-[180px]"
              />
            ) : (
              <QrCode size={150} color="#0F172A" />
            )}
          </div>
          {pairCode && (
            <div className="bg-slate-800 p-2.5 rounded-lg mb-2.5 tracking-[3px] font-extrabold text-lg text-[#25D366]">
              {pairCode}
            </div>
          )}
          <p className="m-0 mb-3 text-[11px] text-slate-400">{statusMsg}</p>
          <div className="flex gap-2 justify-center">
            <button
              disabled={busy}
              onClick={() => void handleConnect()}
              className="inline-flex items-center gap-1.5 bg-[#25D366] text-green-950 border-0 rounded-lg px-3 py-1.5 text-[11px] font-bold cursor-pointer"
            >
              <RefreshCw size={12} /> Connect / Refresh QR
            </button>
            <button
              disabled={busy}
              onClick={() => void handlePairCode()}
              className="inline-flex items-center gap-1.5 bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <Smartphone size={12} /> 8-Digit Code
            </button>
            <button
              disabled={busy}
              onClick={() => void handleResetLockfile()}
              title="Clear stale Chromium SingletonLock and force reconnect"
              className="inline-flex items-center gap-1.5 bg-red-900 text-red-200 border border-red-500 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <RotateCcw size={12} /> Reset Lock
            </button>
          </div>
        </div>
      </div>
    );
  }
);

LindaAccountPairingQrModal.displayName = 'LindaAccountPairingQrModal';
export default LindaAccountPairingQrModal;
