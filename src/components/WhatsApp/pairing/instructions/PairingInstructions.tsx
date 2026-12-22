// src/components/WhatsApp/pairing/instructions/PairingInstructions.tsx (< 350 lines | AEG-042)
import React from 'react';
import type { PairingMethod } from '../pairing.types';

export interface PairingInstructionsProps {
  readonly method: PairingMethod;
}

export const PairingInstructions: React.FC<PairingInstructionsProps> = ({ method }) =>
  method === 'qr' ? (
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
  );
