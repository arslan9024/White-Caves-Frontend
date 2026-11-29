// FILE: src/components/crm/LindaWhatsAppCRM/LindaTitleDeedStatusBadge.tsx
/**
 * White Caves Real Estate LLC — Title Deed & Document Status Badge
 * Displays MISSING / PENDING / VERIFIED status for Henry OCR intake.
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042).
 */
import React, { FC } from 'react';
import { FileCheck, FileX, FileClock } from 'lucide-react';

export type DocStatus = 'missing' | 'pending' | 'verified';

export interface LindaTitleDeedStatusBadgeProps {
  status: DocStatus;
  label?: string;
}

const STATUS_CONFIG: Record<
  DocStatus,
  { icon: React.ReactNode; color: string; bg: string; border: string; text: string }
> = {
  missing: {
    icon: <FileX size={12} />,
    color: '#FCA5A5',
    bg: 'rgba(239, 68, 68, 0.14)',
    border: 'rgba(239, 68, 68, 0.4)',
    text: 'MISSING',
  },
  pending: {
    icon: <FileClock size={12} />,
    color: '#FCD34D',
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.4)',
    text: 'PENDING OCR',
  },
  verified: {
    icon: <FileCheck size={12} />,
    color: '#4ADE80',
    bg: 'rgba(34, 197, 94, 0.14)',
    border: 'rgba(34, 197, 94, 0.4)',
    text: 'VERIFIED',
  },
};

export const LindaTitleDeedStatusBadge: FC<LindaTitleDeedStatusBadgeProps> = ({
  status,
  label = 'Title Deed / KYC',
}) => {
  const cfg = STATUS_CONFIG[status];
  return (
    <div
      data-testid={`linda-doc-status-${status}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 8px',
        borderRadius: 6,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        color: cfg.color,
        fontSize: '0.68rem',
        fontWeight: 700,
      }}
    >
      {cfg.icon}
      <span>{label}:</span>
      <span>{cfg.text}</span>
    </div>
  );
};
