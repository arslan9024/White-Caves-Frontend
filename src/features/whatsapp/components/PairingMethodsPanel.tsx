// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/PairingMethodsPanel.tsx
// AEGIS V6.0 | Side-by-Side 8-Digit Code & QR Scan Panel (< 150 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Check, CheckCircle2, Copy, RefreshCw } from 'lucide-react';

const QR_RADIUS = 14;
const QR_CIRCUMFERENCE = 2 * Math.PI * QR_RADIUS;

interface PairingMethodsPanelProps {
  readonly isLiveReady: boolean;
  readonly pairingCode: string | null;
  readonly qrDataUrl: string | null;
  readonly qrCountdown: number;
  readonly copied: boolean;
  readonly isStarting: boolean;
  readonly onCopyCode: () => void;
  readonly onRefresh: () => void;
}

export const PairingMethodsPanel: React.FC<PairingMethodsPanelProps> = ({
  isLiveReady,
  pairingCode,
  qrDataUrl,
  qrCountdown,
  copied,
  isStarting,
  onCopyCode,
  onRefresh,
}) => {
  if (isLiveReady) {
    return (
      <div className="flex h-full items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
        <CheckCircle2 className="h-6 w-6 shrink-0" />
        <span>Device linked and 3-shard vault verified. Ready for dispatch.</span>
      </div>
    );
  }

  const codeChars = (pairingCode ?? '')
    .replace(/[^A-Z0-9]/gi, '')
    .slice(0, 8)
    .split('');
  const qrDashOffset = QR_CIRCUMFERENCE * (1 - qrCountdown / 60);

  return (
    <div className="grid h-full grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex flex-col items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-center dark:border-slate-800 dark:bg-slate-900/40">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          8-Digit Phone Code
        </span>
        {codeChars.length > 0 ? (
          <div className="my-3 flex flex-wrap justify-center gap-1">
            {codeChars.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className="flex h-9 w-7 items-center justify-center rounded-md border border-emerald-300 bg-white font-mono text-base font-bold text-emerald-700 shadow-2xs dark:border-emerald-800 dark:bg-slate-950 dark:text-emerald-400"
              >
                {ch}
              </span>
            ))}
          </div>
        ) : (
          <p className="my-4 text-xs text-slate-500">Waiting for 8-digit code...</p>
        )}
        <button
          type="button"
          disabled={!pairingCode}
          onClick={onCopyCode}
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 dark:border-emerald-800 dark:bg-slate-950 dark:text-emerald-300"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy Code'}
        </button>
      </div>

      <div className="flex flex-col items-center justify-between rounded-lg border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-950">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          QR Code Scan
        </span>
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="WhatsApp Pairing QR"
            className="my-2 h-32 w-32 rounded-md bg-white p-1"
          />
        ) : (
          <div className="my-2 flex h-32 w-32 items-center justify-center rounded-md border border-dashed border-slate-300 px-2 text-xs text-slate-500 dark:border-slate-700">
            QR ready on handshake
          </div>
        )}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-8 w-8 items-center justify-center">
            <svg className="h-8 w-8 -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r={QR_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-slate-200 dark:text-slate-800"
              />
              <circle
                cx="18"
                cy="18"
                r={QR_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray={QR_CIRCUMFERENCE}
                strokeDashoffset={qrDashOffset}
                className="text-emerald-500 transition-all duration-500"
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              {qrCountdown}
            </span>
          </div>
          <button
            type="button"
            disabled={isStarting}
            onClick={onRefresh}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <RefreshCw className={`h-3 w-3 ${isStarting ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
};
