import React, { FC, useCallback, useEffect, useState } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  CheckCircle2,
  CalendarClock,
  Ban,
  RefreshCw,
  MessageSquareOff,
} from 'lucide-react';
import { authFetch } from '../../utils/authFetch';

interface OccasionCallItem {
  id: string;
  phone: string;
  phoneDigits: string;
  ownerName: string;
  cluster: string;
  whatsappConsent: boolean;
  whatsappRejectionReason: string;
  rejectionLevel: number;
  callConsent: 'PENDING' | 'GRANTED' | 'REJECTED' | 'CALLBACK_LATER';
  callQueueStatus: string;
  callOutcomeNotes: string | null;
  nextOccasionTarget: string;
  forwardedToCallSectionAt: string | null;
  callConsentUpdatedAt: string | null;
}

interface QueueSummary {
  level1QueuedForCall: number;
  convertedOnCall: number;
  level2PermanentDnc: number;
}

export const OccasionCallQueuePanel: FC = () => {
  const [items, setItems] = useState<OccasionCallItem[]>([]);
  const [summary, setSummary] = useState<QueueSummary>({
    level1QueuedForCall: 0,
    convertedOnCall: 0,
    level2PermanentDnc: 0,
  });
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [noteByPhone, setNoteByPhone] = useState<Record<string, string>>({});
  const [reEnableWaByPhone, setReEnableWaByPhone] = useState<Record<string, boolean>>({});
  const [savingPhone, setSavingPhone] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/calls/occasion-queue');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setItems(json?.data?.items || []);
      if (json?.data?.summary) setSummary(json.data.summary);
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load Occasion Call Queue',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const submitSecondConsent = async (
    item: OccasionCallItem,
    callConsent: 'GRANTED' | 'CALLBACK_LATER' | 'REJECTED'
  ) => {
    setSavingPhone(item.phoneDigits);
    setBanner(null);
    try {
      const res = await authFetch(
        `/api/calls/occasion-queue/${encodeURIComponent(item.phoneDigits)}/consent`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            callConsent,
            notes: noteByPhone[item.phoneDigits] || undefined,
            reEnableWhatsapp:
              callConsent === 'GRANTED' ? Boolean(reEnableWaByPhone[item.phoneDigits]) : false,
          }),
        }
      );
      if (!res.ok) throw new Error(`Failed to save call consent (HTTP ${res.status})`);
      setBanner({
        type: 'ok',
        text:
          callConsent === 'REJECTED'
            ? `${item.ownerName} marked Level 2 Permanent DNC (WhatsApp + Phone Call blocked).`
            : callConsent === 'GRANTED'
              ? `Second Consent GRANTED saved for ${item.ownerName}.`
              : `${item.ownerName} scheduled for next important occasion greeting call.`,
      });
      await loadQueue();
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update call consent',
      });
    } finally {
      setSavingPhone(null);
    }
  };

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
          {items.map(item => {
            const isLevel2 = item.rejectionLevel >= 2 || item.callConsent === 'REJECTED';
            return (
              <div
                key={item.id || item.phoneDigits}
                style={{
                  border: '1px solid #E2E8F0',
                  borderLeft: `4px solid ${isLevel2 ? '#0F172A' : item.callConsent === 'GRANTED' ? '#10B981' : '#EF4444'}`,
                  borderRadius: 10,
                  padding: 14,
                  background: '#F8FAFC',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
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
                        color: isLevel2
                          ? '#FFFFFF'
                          : item.callConsent === 'GRANTED'
                            ? '#065F46'
                            : '#991B1B',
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
                    style={{
                      marginTop: 12,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="text"
                      placeholder="MD phone call notes (e.g. Eid greeting call, asked to follow up next quarter)..."
                      value={noteByPhone[item.phoneDigits] || ''}
                      onChange={e =>
                        setNoteByPhone(prev => ({ ...prev, [item.phoneDigits]: e.target.value }))
                      }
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
                        checked={Boolean(reEnableWaByPhone[item.phoneDigits])}
                        onChange={e =>
                          setReEnableWaByPhone(prev => ({
                            ...prev,
                            [item.phoneDigits]: e.target.checked,
                          }))
                        }
                      />
                      Re-enable WhatsApp
                    </label>
                    <button
                      type="button"
                      disabled={savingPhone === item.phoneDigits}
                      onClick={() => void submitSecondConsent(item, 'GRANTED')}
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
                      disabled={savingPhone === item.phoneDigits}
                      onClick={() => void submitSecondConsent(item, 'CALLBACK_LATER')}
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
                      disabled={savingPhone === item.phoneDigits}
                      onClick={() => void submitSecondConsent(item, 'REJECTED')}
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
          })}
        </div>
      )}
    </div>
  );
};

export default OccasionCallQueuePanel;
