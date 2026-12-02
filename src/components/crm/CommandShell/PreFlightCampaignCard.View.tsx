import React from 'react';
import { ShieldCheck, Play } from 'lucide-react';
import type { PreFlightSummary } from './PreFlightCampaignCard.fp';

export interface PreFlightCampaignCardProps {
  summary: PreFlightSummary;
  onLaunch: () => void;
  disabled?: boolean;
}

export const PreFlightCampaignCard: React.FC<PreFlightCampaignCardProps> = ({
  summary,
  onLaunch,
  disabled = false,
}) => {
  return (
    <div
      data-testid="preflight-campaign-card"
      style={{
        backgroundColor: '#0F172A',
        color: '#FFFFFF',
        border: '1px solid #1E293B',
        borderRadius: 10,
        padding: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <ShieldCheck size={16} color="#E31E24" />
        <span style={{ fontWeight: 700, fontSize: 13 }}>DH2 Part 1 — Pre-Flight Summary</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
        <div>
          Valid JIDs: <strong>{summary.validJids}</strong>
        </div>
        <div>
          Skipped Invalid Numbers: <strong>{summary.skippedInvalidNumbers}</strong>
        </div>
        <div>
          DNC Exclusions: <strong>{summary.dncExclusions}</strong>
        </div>
        <div>
          Estimated Finish Time: <strong>{summary.estimatedFinishTime}</strong>
        </div>
      </div>
      <div
        style={{
          marginTop: 10,
          padding: 8,
          backgroundColor: '#1E293B',
          borderRadius: 6,
          fontSize: 12,
        }}
      >
        <div style={{ color: '#94A3B8', marginBottom: 4 }}>Sample Message</div>
        <div>{summary.sampleMessage}</div>
      </div>
      <button
        type="button"
        onClick={onLaunch}
        disabled={disabled}
        style={{
          marginTop: 12,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          backgroundColor: '#E31E24',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: 6,
          padding: '8px 12px',
          fontWeight: 600,
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        <Play size={14} />
        Launch DH2 Part 1
      </button>
    </div>
  );
};
