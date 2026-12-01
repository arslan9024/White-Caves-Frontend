import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import {
  canRevealSensitiveUnitFields,
  maskSensitiveValue,
  type PrivacyAuditEvent,
} from './PrivacyRevealEye.fp';

export interface PrivacyRevealEyeViewProps {
  unitId: string;
  field: PrivacyAuditEvent['field'];
  value: string;
  userId: string;
  userRole?: string;
  isAuthorized?: boolean;
  onAuditLog?: (event: PrivacyAuditEvent) => void;
}

export const PrivacyRevealEyeView: React.FC<PrivacyRevealEyeViewProps> = ({
  unitId,
  field,
  value,
  userId,
  userRole,
  isAuthorized,
  onAuditLog,
}) => {
  const [revealed, setRevealed] = useState(false);
  const allowed = canRevealSensitiveUnitFields(userRole, isAuthorized);

  const handleToggle = () => {
    if (!allowed) return;
    const next = !revealed;
    setRevealed(next);
    if (next && onAuditLog) {
      onAuditLog({
        unitId,
        field,
        userId,
        timestamp: new Date().toISOString(),
      });
    }
  };

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-primary)]">
      <span dir="ltr">{maskSensitiveValue(value, revealed)}</span>
      {allowed ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-label={revealed ? `Mask ${field}` : `Reveal ${field}`}
          className="p-1 rounded hover:bg-[var(--wc-red-soft)] text-[var(--text-muted)] hover:text-[var(--wc-red)]"
        >
          {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      ) : (
        <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-label="Restricted field" />
      )}
    </span>
  );
};

export default PrivacyRevealEyeView;
