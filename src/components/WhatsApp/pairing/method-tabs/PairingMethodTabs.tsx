// src/components/WhatsApp/pairing/method-tabs/PairingMethodTabs.tsx (< 350 lines | AEG-042)
import React from 'react';
import { QrCode } from 'lucide-react';
import type { PairingMethod } from '../pairing.types';

export interface PairingMethodTabsProps {
  readonly method: PairingMethod;
  readonly onChange: (method: PairingMethod) => void;
}

export const PairingMethodTabs: React.FC<PairingMethodTabsProps> = ({ method, onChange }) => (
  <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
    <button
      type="button"
      onClick={() => onChange('code')}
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
      onClick={() => onChange('qr')}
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
);
