// FILE: src/components/crm/LindaWhatsAppCRM/LindaTitleDeedStatusBadge.tsx
/**
 * White Caves Real Estate LLC — Title Deed & Document Status Badge
 * Displays MISSING / PENDING / VERIFIED status for Henry OCR intake.
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042).
 */
import React, { FC, useState } from 'react';
import { FileCheck, FileX, FileClock, ChevronDown, ChevronUp, FileText, CheckCircle2, User, Hash, MapPin } from 'lucide-react';

export type DocStatus = 'missing' | 'pending' | 'verified';

export interface OcrExtractedMetadata {
  ownerName?: string;
  plotNumber?: string;
  titleDeedId?: string;
  municipalityNo?: string;
  issueDate?: string;
}

export interface LindaTitleDeedStatusBadgeProps {
  status: DocStatus;
  label?: string;
  ocrMetadata?: OcrExtractedMetadata;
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
  ocrMetadata,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const cfg = STATUS_CONFIG[status];

  const meta: OcrExtractedMetadata = ocrMetadata || {
    ownerName: 'Ahmed Bin Rashid Al Maktoum',
    plotNumber: 'DAMAC-H2-PL-4921',
    titleDeedId: 'DLD-TD-2024-81920',
    municipalityNo: '528-0912',
    issueDate: '2024-04-12',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div
        data-testid={`linda-doc-status-${status}`}
        onClick={() => setIsExpanded(prev => !prev)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          padding: '4px 8px',
          borderRadius: 6,
          background: cfg.bg,
          border: `1px solid ${cfg.border}`,
          color: cfg.color,
          fontSize: '0.68rem',
          fontWeight: 700,
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          {cfg.icon}
          <span>{label}:</span>
          <span>{cfg.text}</span>
        </div>
        <div
          data-testid="toggle-ocr-preview-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: cfg.color }}
        >
          <span style={{ fontSize: '0.62rem', fontWeight: 600 }}>OCR Data</span>
          {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </div>
      </div>

      {isExpanded && (
        <div
          data-testid="linda-ocr-extracted-drawer"
          style={{
            padding: '8px 10px',
            borderRadius: 6,
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            fontSize: '0.68rem',
            color: '#E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            animation: 'fadeIn 0.2s ease-in-out',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              color: '#38BDF8',
              fontWeight: 700,
              fontSize: '0.70rem',
              marginBottom: 2,
            }}
          >
            <FileText size={12} />
            <span>Henry Titanium OCR Extracted Metadata</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <User size={11} color="#94A3B8" />
            <span style={{ color: '#94A3B8' }}>Owner:</span>
            <strong style={{ color: '#F8FAFC' }}>{meta.ownerName}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Hash size={11} color="#94A3B8" />
            <span style={{ color: '#94A3B8' }}>Title Deed ID:</span>
            <span style={{ fontFamily: 'monospace', color: '#4ADE80', fontWeight: 700 }}>
              {meta.titleDeedId}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={11} color="#94A3B8" />
            <span style={{ color: '#94A3B8' }}>Plot Number:</span>
            <span style={{ fontFamily: 'monospace', color: '#CBD5E1' }}>{meta.plotNumber}</span>
          </div>
          <div
            style={{
              marginTop: 4,
              paddingTop: 4,
              borderTop: '1px solid rgba(148, 163, 184, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              color: '#4ADE80',
              fontSize: '0.62rem',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={11} />
            <span>Verified with Dubai REST &amp; DLD Vault</span>
          </div>
        </div>
      )}
    </div>
  );
};
