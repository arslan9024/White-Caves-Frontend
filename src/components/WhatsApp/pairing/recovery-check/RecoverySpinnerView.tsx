// src/components/WhatsApp/pairing/recovery-check/RecoverySpinnerView.tsx (< 350 lines | AEG-042)
import React from 'react';
import { RefreshCw } from 'lucide-react';

export const RecoverySpinnerView: React.FC = () => (
  <div className="my-6 flex flex-col items-center justify-center gap-3 text-center">
    <RefreshCw className="h-6 w-6 animate-spin text-red-500" />
    <p className="text-sm font-medium text-slate-900 dark:text-white">
      Trying to recover session...
    </p>
    <p className="text-xs text-slate-500 dark:text-slate-400">
      Checking saved WhatsApp Web auth before requesting a new code or QR.
    </p>
  </div>
);
