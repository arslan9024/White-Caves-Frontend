// src/pages/serverStatus/ReLinkMasterBanner.tsx
import React, { useState } from 'react';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';

interface ReLinkMasterBannerProps {
  visible: boolean;
  onPaired?: () => void;
}

interface PairResponse {
  success?: boolean;
  code?: string | null;
  data?: { pairingCode?: string | null };
  error?: string;
}

export const ReLinkMasterBanner: React.FC<ReLinkMasterBannerProps> = ({ visible, onPaired }) => {
  const [requesting, setRequesting] = useState(false);
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!visible) return null;

  const handleRequestPair = async () => {
    setRequesting(true);
    setError(null);
    try {
      const res = await executeApiFetch<PairResponse>({
        url: '/api/whatsapp/fleet/session-master/pair',
        method: 'POST',
        body: { mode: 'code' },
      });
      const code = res.code ?? res.data?.pairingCode ?? null;
      setPairingCode(code);
      onPaired?.();
    } catch (err) {
      console.warn('[ReLinkMasterBanner] Failed to request pairing code', err);
      setError('Failed to request pairing code for ***0056');
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div
      data-testid="relink-master-banner"
      className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-2.5 text-xs text-amber-200"
    >
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
        <span>
          Master session quarantined or needs pairing.{' '}
          {pairingCode ? (
            <strong className="font-mono text-white">Code: {pairingCode}</strong>
          ) : (
            'Link ***0056 to restore READY state and capture vault snapshot.'
          )}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {error && <span className="text-red-300">{error}</span>}
        <button
          type="button"
          onClick={() => void handleRequestPair()}
          disabled={requesting}
          className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
        >
          <KeyRound className="h-3.5 w-3.5" />
          {requesting ? 'Requesting...' : 'Re-Link Master Device (***0056)'}
        </button>
      </div>
    </div>
  );
};
