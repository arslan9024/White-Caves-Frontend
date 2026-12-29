// src/features/whatsapp/components/PairingCooldownBadge.tsx
// @public-api (consumed by src/pages/serverStatus/PrimaryMasterAccountCard.tsx)
import React from 'react';
import { Clock, ShieldCheck, AlertTriangle } from 'lucide-react';

export interface PairingCooldownBadgeProps {
  remainingSeconds: number;
  reason?: string | null;
  maskedPhone?: string | null;
}

export const PairingCooldownBadge: React.FC<PairingCooldownBadgeProps> = React.memo(
  ({ remainingSeconds, reason, maskedPhone }) => {
    if (remainingSeconds <= 0 && !reason) {
      return null;
    }

    const phoneLabel = maskedPhone ? ` (${maskedPhone})` : '';

    if (remainingSeconds > 0) {
      return (
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400 border border-amber-500/30"
          data-testid="pairing-cooldown-badge"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{`PAIRING_COOLDOWN: ${remainingSeconds}s remaining${phoneLabel}`}</span>
        </span>
      );
    }

    const isSeeded = reason === 'VAULT_WARMUP_SEEDED';
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border ${
          isSeeded
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            : 'bg-slate-500/10 text-slate-300 border-slate-500/30'
        }`}
        data-testid="pairing-cooldown-badge"
      >
        {isSeeded ? (
          <ShieldCheck className="h-3.5 w-3.5" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5" />
        )}
        <span>{`${reason}${phoneLabel}`}</span>
      </span>
    );
  }
);

PairingCooldownBadge.displayName = 'PairingCooldownBadge';
