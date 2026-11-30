import React, { FC } from 'react';
import { PhoneCall, RefreshCw } from 'lucide-react';
import { useOccasionCallQueue } from './OccasionCallQueue.logic';
import { OccasionCallItemRow } from './OccasionCallItemRow';

export const OccasionCallQueuePanel: FC = () => {
  const {
    items,
    summary,
    loading,
    banner,
    noteByPhone,
    setNoteByPhone,
    reEnableWaByPhone,
    setReEnableWaByPhone,
    savingPhone,
    loadQueue,
    submitSecondConsent,
  } = useOccasionCallQueue();

  return (
    <div
      data-testid="occasion-call-queue-panel"
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 12,
        padding: 20,
        color: '#0F172A',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <div>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: 18 }}>
            <PhoneCall size={20} color="#EF4444" />
            MD Personal Occasion Call Queue (WhatsApp Level-1 Rejection)
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#475569' }}>
            Owners who stopped WhatsApp (Level 1) are permanently blocked on WhatsApp and queued
            here for personal MD greeting calls on important occasions. Record Second Consent (Level
            2) after calling.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadQueue()}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 8,
            border: '1px solid #CBD5E1',
            background: '#F8FAFC',
            color: '#0F172A',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={14} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {banner && (
        <div
          role="status"
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            background: banner.type === 'ok' ? '#ECFDF5' : '#FEF2F2',
            color: banner.type === 'ok' ? '#065F46' : '#991B1B',
            border: `1px solid ${banner.type === 'ok' ? '#A7F3D0' : '#FECACA'}`,
          }}
        >
          {banner.text}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            padding: 14,
            borderRadius: 10,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#991B1B' }}>
            LEVEL 1 — QUEUED FOR MD CALL
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#EF4444' }}>
            {summary.level1QueuedForCall}
          </div>
        </div>
        <div
          style={{
            padding: 14,
            borderRadius: 10,
            background: '#ECFDF5',
            border: '1px solid #A7F3D0',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#065F46' }}>
            SECOND CONSENT GRANTED (CALL)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#059669' }}>
            {summary.convertedOnCall}
          </div>
        </div>
        <div style={{ padding: 14, borderRadius: 10, background: '#0F172A', color: '#FFFFFF' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8' }}>
            LEVEL 2 — PERMANENT FULL DNC
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>
            {summary.level2PermanentDnc}
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <p style={{ color: '#64748B', fontSize: 14 }}>
          No Level-1 WhatsApp opt-out leads in the personal occasion call queue yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map(item => (
            <OccasionCallItemRow
              key={item.id || item.phoneDigits}
              item={item}
              note={noteByPhone[item.phoneDigits] || ''}
              reEnableWa={Boolean(reEnableWaByPhone[item.phoneDigits])}
              saving={savingPhone === item.phoneDigits}
              onNoteChange={val => setNoteByPhone(prev => ({ ...prev, [item.phoneDigits]: val }))}
              onReEnableWaChange={val =>
                setReEnableWaByPhone(prev => ({ ...prev, [item.phoneDigits]: val }))
              }
              onSubmitConsent={submitSecondConsent}
            />
          ))}
        </div>
      )}
    </div>
  );
};
