import React, { useState } from 'react';
import { KeyRound, X, Copy } from 'lucide-react';
import { maskPhoneDigits } from './primaryMasterCard.fp';

interface InlinePairingDrawerProps {
  phoneDigits: string;
  status: string;
  pairingCode?: string | null;
  onClose: () => void;
}

export const InlinePairingDrawer: React.FC<InlinePairingDrawerProps> = ({
  phoneDigits,
  status,
  pairingCode,
  onClose,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  return (
    <div
      data-testid="inline-pairing-drawer"
      className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-300">
          <KeyRound className="h-4 w-4" />
          <span className="text-xs font-semibold">
            Pairing Required ({maskPhoneDigits(phoneDigits)} — {status})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close pairing drawer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-300">
        <span>8-Digit Pairing Code:</span>
        <span className="font-mono text-sm font-bold tracking-widest text-amber-200">
          {pairingCode ?? 'AWAITING-CODE'}
        </span>
        {pairingCode && (
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(pairingCode);
              setCopiedCode(true);
            }}
            className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
          >
            <Copy className="h-3 w-3" />
            {copiedCode ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
    </div>
  );
};
