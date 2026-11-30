import React, { FC } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  CheckCircle2,
  CalendarClock,
  Ban,
  MessageSquareOff,
} from 'lucide-react';
import type { OccasionCallItem } from './OccasionCallQueue.logic';

interface OccasionCallItemRowProps {
  item: OccasionCallItem;
  note: string;
  reEnableWa: boolean;
  saving: boolean;
  onNoteChange: (val: string) => void;
  onReEnableWaChange: (val: boolean) => void;
  onSubmitConsent: (
    item: OccasionCallItem,
    consent: 'GRANTED' | 'CALLBACK_LATER' | 'REJECTED'
  ) => void;
}

export const OccasionCallItemRow: FC<OccasionCallItemRowProps> = ({
  item,
  note,
  reEnableWa,
  saving,
  onNoteChange,
  onReEnableWaChange,
  onSubmitConsent,
}) => {
  const isLevel2 = item.rejectionLevel >= 2 || item.callConsent === 'REJECTED';

  return (
    <div
      style={{
        border: '1px solid #E2E8F0',
        borderLeft: `4px solid ${isLevel2 ? '#0F172A' : item.callConsent === 'GRANTED' ? '#10B981' : '#EF4444'}`,
        borderRadius: 10,
        padding: 14,
        background: '#F8FAFC',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15 }}>
            {item.ownerName} · <span style={{ color: '#EF4444' }}>{item.phone}</span>
          </div>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
            Cluster: <strong>{item.cluster}</strong> · Occasion:{' '}
            <strong>{item.nextOccasionTarget}</strong>
          </div>
          <div
            style={{
              fontSize: 12,
              color: '#64748B',
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <MessageSquareOff size={13} color="#EF4444" />
            {item.whatsappRejectionReason}
          </div>
          {item.callOutcomeNotes && (
            <div style={{ fontSize: 12, color: '#0F172A', marginTop: 4 }}>
              Call Note: <em>{item.callOutcomeNotes}</em>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              background: isLevel2
                ? '#0F172A'
                : item.callConsent === 'GRANTED'
                  ? '#D1FAE5'
                  : '#FEE2E2',
              color: isLevel2 ? '#FFFFFF' : item.callConsent === 'GRANTED' ? '#065F46' : '#991B1B',
            }}
          >
            {isLevel2 ? 'LEVEL 2 FULL DNC' : `L1 WA DNC · CALL: ${item.callConsent}`}
          </span>
          {!isLevel2 && (
            <a
              href={`tel:${item.phone}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 8,
                background: '#EF4444',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 12,
                textDecoration: 'none',
              }}
            >
              <PhoneCall size={13} />
              Call Owner
            </a>
          )}
        </div>
      </div>

      {!isLevel2 && (
        <div
          style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}
        >
          <input
            type="text"
            placeholder="MD phone call notes (e.g. Eid greeting call, asked to follow up next quarter)..."
            value={note}
            onChange={e => onNoteChange(e.target.value)}
            style={{
              flex: '1 1 260px',
              padding: '7px 10px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              fontSize: 12,
              background: '#FFFFFF',
            }}
          />
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 12,
              color: '#334155',
            }}
          >
            <input
              type="checkbox"
              checked={reEnableWa}
              onChange={e => onReEnableWaChange(e.target.checked)}
            />
            Re-enable WhatsApp
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSubmitConsent(item, 'GRANTED')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 10px',
              borderRadius: 8,
              border: 'none',
              background: '#10B981',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            <CheckCircle2 size={13} />
            Call Consent Granted
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSubmitConsent(item, 'CALLBACK_LATER')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 10px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#0F172A',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            <CalendarClock size={13} />
            Next Occasion
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSubmitConsent(item, 'REJECTED')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 10px',
              borderRadius: 8,
              border: 'none',
              background: '#0F172A',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            <Ban size={13} />
            Declined Call (Level 2 DNC)
          </button>
        </div>
      )}
      {isLevel2 && (
        <div
          style={{
            marginTop: 8,
            fontSize: 12,
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <ShieldAlert size={13} color="#0F172A" />
          Permanent Level-2 DNC: Both WhatsApp and Phone Calls are blocked permanently.
        </div>
      )}
    </div>
  );
};
