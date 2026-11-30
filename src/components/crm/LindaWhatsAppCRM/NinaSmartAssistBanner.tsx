import React, { FC } from 'react';
import { Sparkles, Bot, ArrowRight, ShieldCheck, Mail, Building } from 'lucide-react';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';

export interface NinaSmartAssistBannerProps {
  isDark: boolean;
  selectedConv?: LindaConversationItem;
  onApplyAssist: (text: string) => void;
  onRequestDianaEmailSync?: () => void;
  onRequestMaryInventorySync?: () => void;
}

export const NinaSmartAssistBanner: FC<NinaSmartAssistBannerProps> = ({
  isDark,
  selectedConv,
  onApplyAssist,
  onRequestDianaEmailSync,
  onRequestMaryInventorySync,
}) => {
  if (!selectedConv) return null;

  // Determine smart suggestion based on intent & cluster
  const cluster = selectedConv.cluster || 'DAMAC Hills 2';
  const unit = selectedConv.unit || 'Villa';
  const contact = selectedConv.contactName || 'Landlord';

  let intentBadge = 'General Discovery';
  let suggestedText = `Hello ${contact}, this is White Caves. Regarding your ${unit} in ${cluster}, our leasing desk has qualified pre-screened tenants ready with 1-4 cheques. May we share our verified tenancy terms?`;
  let channelRecommendation = 'WhatsApp Active';

  if (selectedConv.intent === 'LANDLORD_ACQUISITION' || selectedConv.sentiment === 'URGENT') {
    intentBadge = 'Hot Landlord Acquisition (Stage 2 Closer)';
    suggestedText = `Dear ${contact}, White Caves Real Estate LLC has active corporate tenants specifically seeking units in ${cluster}. Our DLD-licensed brokerage can conclude your Form A within 24 hours. Would today suit for a 5-min briefing?`;
    channelRecommendation = 'Cross-Channel: Email + WA Follow-up';
  } else if (selectedConv.intent === 'EJARI_RENEWAL') {
    intentBadge = 'DLD / Ejari Tenancy Life Cycle';
    suggestedText = `Hi ${contact}, regarding your Ejari renewal for ${unit} in ${cluster}, our compliance desk can draft and register your unified DLD contract seamlessly within 15 minutes.`;
    channelRecommendation = 'Compliance Gate / Henry Review';
  } else if (selectedConv.sentiment === 'POSITIVE') {
    intentBadge = 'Positive Landlord Engagement';
    suggestedText = `Thank you ${contact}! We are preparing the comparative market appraisal for ${unit} (${cluster}) aligned with the latest DLD Rent Index. Shall I send the PDF over WhatsApp?`;
  }

  return (
    <div
      style={{
        padding: '8px 14px',
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(241, 245, 249, 0.95)',
        borderTop: isDark
          ? '1px solid rgba(59, 130, 246, 0.25)'
          : '1px solid rgba(59, 130, 246, 0.3)',
        borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid #E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(59, 130, 246, 0.15)',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              color: '#3B82F6',
              padding: '2px 7px',
              borderRadius: 6,
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: '0.04em',
            }}
          >
            <Bot size={11} />
            AMGR-08-1-01 AI NINA
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: isDark ? '#94A3B8' : '#475569',
            }}
          >
            Smart Assist: <span style={{ color: '#10B981' }}>{intentBadge}</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {onRequestDianaEmailSync && (
            <button
              type="button"
              onClick={onRequestDianaEmailSync}
              title="Escalate to Diana Email Outreach"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 7px',
                borderRadius: 4,
                border: '1px solid rgba(148, 163, 184, 0.3)',
                background: 'transparent',
                color: isDark ? '#CBD5E1' : '#475569',
                fontSize: 10,
                cursor: 'pointer',
              }}
            >
              <Mail size={10} />
              Diana Sync
            </button>
          )}

          {onRequestMaryInventorySync && (
            <button
              type="button"
              onClick={onRequestMaryInventorySync}
              title="Match Mary Inventory Specs"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 7px',
                borderRadius: 4,
                border: '1px solid rgba(148, 163, 184, 0.3)',
                background: 'transparent',
                color: isDark ? '#CBD5E1' : '#475569',
                fontSize: 10,
                cursor: 'pointer',
              }}
            >
              <Building size={10} />
              Mary Specs
            </button>
          )}

          <span
            style={{
              fontSize: 10,
              color: isDark ? '#64748B' : '#94A3B8',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <ShieldCheck size={11} color="#10B981" />
            {channelRecommendation}
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          background: isDark ? 'rgba(30, 41, 59, 0.6)' : '#FFFFFF',
          padding: '6px 10px',
          borderRadius: 6,
          border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: isDark ? '#E2E8F0' : '#1E293B',
            lineHeight: 1.4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          <Sparkles
            size={11}
            color="#F59E0B"
            style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }}
          />
          {suggestedText}
        </div>

        <button
          type="button"
          onClick={() => onApplyAssist(suggestedText)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 4,
            padding: '3px 9px',
            fontSize: 10,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Use Draft
          <ArrowRight size={10} />
        </button>
      </div>
    </div>
  );
};
