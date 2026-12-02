import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface MdPrivacyUnmaskProps {
  targetId: string;
  field?: string;
  maskedValue: string;
  unmaskedValue: string;
  isMdUser: boolean;
}

export const MdPrivacyUnmask: React.FC<MdPrivacyUnmaskProps> = ({
  targetId,
  field = 'phone',
  maskedValue,
  unmaskedValue,
  isMdUser,
}) => {
  const [revealed, setRevealed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!revealed) return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setRevealed(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [revealed]);

  const handleUnmask = async () => {
    if (!isMdUser || revealed) return;
    try {
      await fetch('/api/audit/unmask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId, field, maskedValue }),
      });
      setRevealed(true);
      setSecondsLeft(30);
    } catch {
      // keep masked on audit failure
    }
  };

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span data-testid="privacy-value">{revealed ? unmaskedValue : maskedValue}</span>
      {isMdUser && (
        <button
          type="button"
          onClick={handleUnmask}
          disabled={revealed}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '2px 6px',
            fontSize: 11,
            borderRadius: 4,
            border: '1px solid #334155',
            backgroundColor: revealed ? '#E31E24' : '#0F172A',
            color: '#FFFFFF',
            cursor: revealed ? 'default' : 'pointer',
          }}
        >
          {revealed ? <EyeOff size={12} /> : <Eye size={12} />}
          {revealed ? `${secondsLeft}s` : 'Unmask 30s'}
        </button>
      )}
    </span>
  );
};
