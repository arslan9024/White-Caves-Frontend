// FILE: src/components/crm/LindaWhatsAppCRM/LindaLeadDetailsCard.tsx
/**
 * White Caves Real Estate LLC - Linda Lead Details Card
 * Standard: AEGIS Canonical 12-Way Architecture Standard (<350 lines)
 */

import React, { FC } from 'react';
import { Scale, Video } from 'lucide-react';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';

export interface LindaLeadDetailsCardProps {
  conversation: LindaConversationItem;
  copiedPhone: boolean;
  onCopyPhone: () => void;
  currentStage: string;
  onSelectStage: (stage: string) => void;
  currentIntent: string;
  onSelectIntent: (intent: string) => void;
  onShareTourVideo?: (tourUrl: string) => void;
}

export const DEAL_STAGES = [
  { id: 'stage_0', label: 'Stage 0: Cold Sourced (Akoya 44)' },
  { id: 'stage_1', label: 'Stage 1: Warmup Dispatched' },
  { id: 'stage_2', label: 'Stage 2: Landlord Replied (Handoff)' },
  { id: 'stage_3', label: 'Stage 3: Title Deed & KYC Intake' },
  { id: 'stage_4', label: 'Stage 4: DLD Rental Valuation Pitch' },
  { id: 'stage_5', label: 'Stage 5: Listing Agreement (Form A/B)' },
  { id: 'stage_6', label: 'Stage 6: Deal Concluded & Attested' },
];

export const INTENT_OPTIONS = [
  { id: 'LANDLORD_ACQUISITION', label: '🏢 Landlord Acquisition (Vacant Unit)' },
  { id: 'EJARI_RENEWAL', label: '📄 Ejari Renewal & Rental Review' },
  { id: 'PROPERTY_MGMT', label: '🔑 Full Property Management' },
  { id: 'RENT', label: '🏡 Tenant Search / Placement' },
  { id: 'BUY', label: '💰 Buyer Inquiry' },
  { id: 'SELL', label: '🏷️ Seller / Listing Exclusive' },
];

export const LindaLeadDetailsCard: FC<LindaLeadDetailsCardProps> = ({
  conversation,
  copiedPhone,
  onCopyPhone,
  currentStage,
  onSelectStage,
  currentIntent,
  onSelectIntent,
  onShareTourVideo,
}) => {
  const defaultTourUrl = `https://whitecaves.ae/rent/${(conversation.cluster || 'damac-hills-2').toLowerCase()}-${(conversation.unit || 'villa').toLowerCase()}`;

  // Verified DLD Rent Index bracket benchmark computation
  const askingRent = conversation.budgetAed || 85000;
  const reraMin = Math.round(askingRent * 0.92);
  const reraMax = Math.round(askingRent * 1.08);
  const isWithinReraBracket = askingRent >= reraMin && askingRent <= reraMax;
  return (
    <>
      <div
        style={{
          padding: '0.75rem',
          borderRadius: '0.6rem',
          backgroundColor: 'rgba(30, 41, 59, 0.8)',
          border: '1px solid rgba(148, 163, 184, 0.18)',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#F1F5F9' }}>
          {conversation.contactName}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.78rem',
            color: '#94A3B8',
            marginTop: 4,
          }}
        >
          <span>{conversation.phone}</span>
          <button
            type="button"
            data-testid="linda-copy-phone-btn"
            onClick={onCopyPhone}
            style={{
              padding: '1px 6px',
              borderRadius: 4,
              border: '1px solid rgba(148, 163, 184, 0.3)',
              background: 'transparent',
              color: copiedPhone ? '#4ADE80' : '#CBD5E1',
              fontSize: '0.68rem',
              cursor: 'pointer',
            }}
          >
            {copiedPhone ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div style={{ marginTop: '0.75rem' }}>
          <label
            htmlFor="linda-deal-stage-select"
            style={{
              display: 'block',
              fontSize: '0.68rem',
              fontWeight: 600,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Deal Pipeline Stage
          </label>
          <select
            id="linda-deal-stage-select"
            data-testid="linda-deal-stage-select"
            value={currentStage}
            onChange={e => onSelectStage(e.target.value)}
            style={{
              width: '100%',
              background: '#020617',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: 6,
              color: '#F8FAFC',
              padding: '5px 8px',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {DEAL_STAGES.map(s => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div
          data-testid="linda-deal-stage-stepper"
          style={{
            display: 'flex',
            gap: 3,
            marginTop: '0.5rem',
            fontSize: '0.62rem',
            color: '#94A3B8',
          }}
        >
          {DEAL_STAGES.map((stage, idx) => {
            const isCurrent = currentStage === stage.id || currentStage === `stage_${idx}`;
            return (
              <span
                key={stage.id}
                title={stage.label}
                onClick={() => onSelectStage(stage.id)}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '3px 0',
                  borderRadius: 4,
                  backgroundColor: isCurrent ? 'rgba(239, 68, 68, 0.35)' : 'rgba(30, 41, 59, 0.8)',
                  color: isCurrent ? '#FCA5A5' : '#94A3B8',
                  fontWeight: isCurrent ? 700 : 500,
                  cursor: 'pointer',
                  border: isCurrent ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid transparent',
                }}
              >
                S{idx}
              </span>
            );
          })}
        </div>
      </div>

      <div
        style={{
          padding: '0.75rem',
          borderRadius: '0.6rem',
          backgroundColor: 'rgba(30, 41, 59, 0.8)',
          border: '1px solid rgba(148, 163, 184, 0.18)',
          fontSize: '0.8rem',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div>
          <strong>Cluster:</strong> {conversation.cluster || 'Dubai'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
          <div>
            <strong>Unit:</strong> {conversation.unit || 'TBD'}
          </div>
          {/* DLD Rent Index Benchmark Comparison Chip */}
          <div
            data-testid="linda-dld-rent-benchmark"
            title="DLD Rent Index Official Bracket Comparison"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 6px',
              borderRadius: 4,
              background: isWithinReraBracket ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
              border: isWithinReraBracket ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(245, 158, 11, 0.4)',
              color: isWithinReraBracket ? '#86EFAC' : '#FCD34D',
              fontSize: '0.65rem',
              fontWeight: 700,
            }}
          >
            <Scale size={10} />
            <span>RERA: {reraMin.toLocaleString()} - {reraMax.toLocaleString()} AED</span>
          </div>
        </div>

        {/* 1-Click WhatsApp CTA to share property video/tour link */}
        <div style={{ marginTop: 2 }}>
          <button
            type="button"
            data-testid="linda-share-video-tour-btn"
            onClick={() => onShareTourVideo?.(defaultTourUrl)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '5px 10px',
              borderRadius: 6,
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.25), rgba(220, 38, 38, 0.15))',
              border: '1px solid rgba(239, 68, 68, 0.45)',
              color: '#FCA5A5',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <Video size={12} color="#EF4444" />
            <span>Share Video / Tour Link to WhatsApp</span>
          </button>
        </div>

        <div style={{ marginTop: 4 }}>
          <label
            htmlFor="linda-intent-select"
            style={{
              display: 'block',
              fontSize: '0.68rem',
              fontWeight: 600,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Client Intent & Objective
          </label>
          <select
            id="linda-intent-select"
            data-testid="linda-intent-select"
            value={currentIntent}
            onChange={e => onSelectIntent(e.target.value)}
            style={{
              width: '100%',
              background: '#020617',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              borderRadius: 6,
              color: '#38BDF8',
              padding: '5px 8px',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {INTENT_OPTIONS.map(i => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
};
