import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Edit3,
  Send,
  Clock,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { useTheme } from '../../../../context/ThemeContext';
import { useLanguage } from '../../../../context/LanguageContext';
import useCurrency from '../../../../context/CurrencyContext';
import { notifyToast } from '../../../../utils/notifyToast';

export interface NinaDraftItem {
  id: string;
  leadName: string;
  phone: string;
  cluster: string;
  budgetAed: number;
  intent: 'RENTAL_INQUIRY' | 'VIEWING_REQUEST' | 'RENEWAL_FOLLOWUP';
  draftText: string;
  draftTextAr: string;
  confidence: number;
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

const INITIAL_DRAFTS: NinaDraftItem[] = [
  {
    id: 'draft-001',
    leadName: 'Tariq Al Mansoori',
    phone: '+971 50 412 8890',
    cluster: 'DAMAC Hills 2 — Camelia',
    budgetAed: 115000,
    intent: 'VIEWING_REQUEST',
    draftText:
      'Marhaba Tariq! We have a vacant 3BR townhouse in Camelia, DAMAC Hills 2 at AED 115,000/yr (2 cheques). Would tomorrow at 4:00 PM work for a private viewing?',
    draftTextAr:
      'مرحباً طارق! لدينا تاون هاوس 3 غرف نوم شاغر في كاميليا، داماك هيلز 2 بسعر 115,000 درهم سنوياً (شيكين). هل يناسبك غداً الساعة 4:00 عصراً للمعاينة؟',
    confidence: 0.96,
    createdAt: '2 mins ago',
    status: 'PENDING',
  },
  {
    id: 'draft-002',
    leadName: 'Elena Rostova',
    phone: '+971 55 901 3342',
    cluster: 'DAMAC Hills 2 — Albizia',
    budgetAed: 105000,
    intent: 'RENTAL_INQUIRY',
    draftText:
      'Hi Elena, thank you for reaching out to White Caves Real Estate. Our verified 3BR Albizia unit is available for immediate move-in with Ejari registration included.',
    draftTextAr:
      'مرحباً إيلينا، شكراً لتواصلك مع وايت كيفز العقارية. وحدتنا الموثقة في ألبيزيا (3 غرف نوم) متاحة للسكن الفوري مع تسجيل إيجاري.',
    confidence: 0.92,
    createdAt: '8 mins ago',
    status: 'PENDING',
  },
];

export const NinaDraftApprovalTab: React.FC = () => {
  const { isDark } = useTheme();
  const { language, isRTL } = useLanguage();
  const { formatPrice } = (useCurrency as any)();
  const theme = isDark ? 'dark' : 'light';

  const [drafts, setDrafts] = useState<NinaDraftItem[]>(INITIAL_DRAFTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleApprove = (id: string) => {
    setDrafts(prev => prev.map(d => (d.id === id ? { ...d, status: 'APPROVED' } : d)));
    notifyToast(
      'Nina draft approved and queued for WhatsApp dispatch.',
      'Draft Approved',
      'success'
    );
  };

  const handleReject = (id: string) => {
    setDrafts(prev => prev.map(d => (d.id === id ? { ...d, status: 'REJECTED' } : d)));
    notifyToast('Nina draft rejected and returned to training queue.', 'Draft Rejected', 'warning');
  };

  const handleSaveEdit = (id: string) => {
    setDrafts(prev =>
      prev.map(d =>
        d.id === id ? (isRTL ? { ...d, draftTextAr: editText } : { ...d, draftText: editText }) : d
      )
    );
    setEditingId(null);
    notifyToast('Draft message updated.', 'Draft Updated', 'info');
  };

  const pendingCount = drafts.filter(d => d.status === 'PENDING').length;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      data-testid="nina-draft-approval-tab"
      style={{
        background: isDark ? '#0F172A' : '#FFFFFF',
        color: isDark ? '#F8FAFC' : '#0F172A',
        borderRadius: '12px',
        padding: '1.25rem',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={20} color="#EF4444" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {language === 'ar' ? 'اعتماد مسودات نينا' : 'Nina Draft Approval Queue'}
          </h3>
        </div>
        <span
          style={{
            background: '#EF4444',
            color: '#FFFFFF',
            padding: '2px 10px',
            borderRadius: '999px',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}
        >
          {pendingCount} {language === 'ar' ? 'قيد الانتظار' : 'Pending'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {drafts.map(draft => {
          const text = isRTL ? draft.draftTextAr : draft.draftText;
          const isEditing = editingId === draft.id;

          return (
            <div
              key={draft.id}
              data-testid={`nina-draft-${draft.id}`}
              style={{
                padding: '1rem',
                borderRadius: '10px',
                background: isDark ? 'rgba(30,41,59,0.65)' : '#F8FAFC',
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0'}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={15} color="#EF4444" />
                  <strong>{draft.leadName}</strong>
                  <span style={{ fontSize: '0.8rem', opacity: 0.75 }}>{draft.phone}</span>
                </div>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.8rem' }}
                >
                  <span>{draft.cluster}</span>
                  <strong>{formatPrice(draft.budgetAed)}</strong>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      opacity: 0.7,
                    }}
                  >
                    <Clock size={12} /> {draft.createdAt}
                  </span>
                </div>
              </div>

              {isEditing ? (
                <div style={{ marginTop: '8px' }}>
                  <textarea
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid #EF4444',
                      background: isDark ? '#0F172A' : '#FFFFFF',
                      color: isDark ? '#F8FAFC' : '#0F172A',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(draft.id)}
                      style={{
                        background: '#0F172A',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      style={{
                        background: 'transparent',
                        color: 'inherit',
                        border: '1px solid currentColor',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ margin: '8px 0', fontSize: '0.9rem', lineHeight: 1.5 }}>{text}</p>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '10px',
                }}
              >
                <span style={{ fontSize: '0.75rem', opacity: 0.75 }}>
                  Confidence: {Math.round(draft.confidence * 100)}% • {draft.intent}
                </span>

                {draft.status === 'PENDING' ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(draft.id);
                        setEditText(text);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #94A3B8',
                        background: 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(draft.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #EF4444',
                        background: 'transparent',
                        color: '#EF4444',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                      }}
                    >
                      <XCircle size={14} /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprove(draft.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: '#EF4444',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                      }}
                    >
                      <Send size={14} /> Approve & Send
                    </button>
                  </div>
                ) : (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: draft.status === 'APPROVED' ? '#10B981' : '#EF4444',
                    }}
                  >
                    <CheckCircle2 size={14} /> {draft.status}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NinaDraftApprovalTab;
