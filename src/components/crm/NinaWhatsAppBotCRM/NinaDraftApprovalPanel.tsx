import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Edit3,
  Send,
  MessageSquare,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import { useCurrency } from '../../../context/CurrencyContext';

export type DraftStatus = 'pending' | 'approved' | 'rejected';

export interface NinaDraftItem {
  id: string;
  leadName: string;
  phone: string;
  propertyRef: string;
  quotedAmountAed: number;
  draftTextEn: string;
  draftTextAr: string;
  confidence: number;
  createdAt: string;
  status: DraftStatus;
}

const INITIAL_DRAFTS: NinaDraftItem[] = [
  {
    id: 'draft-001',
    leadName: 'Tariq Al Mansoori',
    phone: '+971 50 482 1901',
    propertyRef: 'DXB-MARINA-402',
    quotedAmountAed: 2450000,
    draftTextEn:
      'Hello Tariq, the 2BR Marina Gate residence is available for viewing tomorrow at 4:00 PM. Asking price is',
    draftTextAr:
      'مرحباً طارق، شقة غرفتين في مارينا جيت متاحة للمعاينة غداً الساعة 4:00 مساءً. السعر المطلوب هو',
    confidence: 96,
    createdAt: '2m ago',
    status: 'pending',
  },
  {
    id: 'draft-002',
    leadName: 'Elena Rostova',
    phone: '+971 52 910 3344',
    propertyRef: 'DXB-DOWNTOWN-118',
    quotedAmountAed: 185000,
    draftTextEn:
      'Hi Elena, Ejari renewal and 1-cheque annual lease terms are ready for your Downtown Boulevard unit at',
    draftTextAr:
      'مرحباً إيلينا، تجديد إيجاري وشروط الإيجار السنوي بشيك واحد جاهزة لوحدتك في بوليفارد وسط المدينة بقيمة',
    confidence: 92,
    createdAt: '7m ago',
    status: 'pending',
  },
];

export const NinaDraftApprovalPanel: React.FC = () => {
  const { isDark } = useTheme();
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const isRtl = language === 'ar';

  const [drafts, setDrafts] = useState<NinaDraftItem[]>(INITIAL_DRAFTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBuffer, setEditBuffer] = useState<string>('');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const bgCard = isDark ? '#0F172A' : '#FFFFFF';
  const bgSub = isDark ? '#1E293B' : '#F8FAFC';
  const textPrimary = isDark ? '#FFFFFF' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';
  const borderCol = isDark ? '#334155' : '#E2E8F0';

  const handleDecision = (id: string, status: 'approved' | 'rejected') => {
    setDrafts(prev => prev.map(d => (d.id === id ? { ...d, status } : d)));
    setBannerMessage(
      status === 'approved'
        ? isRtl
          ? 'تمت الموافقة على المسودة وإرسالها عبر واتساب.'
          : 'Draft approved and queued for WhatsApp dispatch.'
        : isRtl
          ? 'تم رفض المسودة وإعادتها للمراجعة.'
          : 'Draft rejected and returned to Nina queue.'
    );
  };

  const startEdit = (item: NinaDraftItem) => {
    setEditingId(item.id);
    setEditBuffer(isRtl ? item.draftTextAr : item.draftTextEn);
  };

  const saveEdit = (id: string) => {
    setDrafts(prev =>
      prev.map(d =>
        d.id === id
          ? isRtl
            ? { ...d, draftTextAr: editBuffer }
            : { ...d, draftTextEn: editBuffer }
          : d
      )
    );
    setEditingId(null);
  };

  const pendingCount = drafts.filter(d => d.status === 'pending').length;

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="nina-draft-approval-panel"
      style={{
        background: bgCard,
        color: textPrimary,
        border: `1px solid ${borderCol}`,
        borderRadius: '12px',
        padding: '1.25rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MessageSquare size={20} color="#EF4444" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {isRtl ? 'موافقات مسودات نينا (واتساب)' : 'Nina Draft Approval Workflow'}
          </h3>
        </div>
        <span
          style={{
            background: '#EF4444',
            color: '#FFFFFF',
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '0.25rem 0.65rem',
            borderRadius: '9999px',
          }}
        >
          {pendingCount} {isRtl ? 'قيد الانتظار' : 'Pending'}
        </span>
      </div>

      {bannerMessage && (
        <div
          role="status"
          style={{
            background: bgSub,
            border: `1px solid #EF4444`,
            borderRadius: '8px',
            padding: '0.6rem 0.9rem',
            marginBottom: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.85rem',
          }}
        >
          <span>{bannerMessage}</span>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: textMuted,
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            ×
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {drafts.map(item => {
          const isEditing = editingId === item.id;
          const bodyText = isRtl ? item.draftTextAr : item.draftTextEn;
          return (
            <div
              key={item.id}
              data-testid={`nina-draft-${item.id}`}
              style={{
                background: bgSub,
                border: `1px solid ${borderCol}`,
                borderRadius: '10px',
                padding: '1rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.5rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>{item.leadName}</strong>{' '}
                  <span style={{ color: textMuted, fontSize: '0.8rem' }}>{item.phone}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    fontSize: '0.75rem',
                    color: textMuted,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <ShieldCheck size={14} color="#EF4444" />
                    {item.confidence}%
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={14} />
                    {item.createdAt}
                  </span>
                  <span style={{ fontWeight: 700, textTransform: 'uppercase' }}>{item.status}</span>
                </div>
              </div>

              {isEditing ? (
                <div style={{ marginBottom: '0.75rem' }}>
                  <textarea
                    value={editBuffer}
                    onChange={e => setEditBuffer(e.target.value)}
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      borderRadius: '6px',
                      border: `1px solid ${borderCol}`,
                      background: bgCard,
                      color: textPrimary,
                      fontSize: '0.875rem',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(item.id)}
                    style={{
                      marginTop: '0.4rem',
                      background: '#0F172A',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    {isRtl ? 'حفظ التعديل' : 'Save Edit'}
                  </button>
                </div>
              ) : (
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.875rem', lineHeight: 1.5 }}>
                  {bodyText} <strong>{formatPrice(item.quotedAmountAed)}</strong> (
                  {item.propertyRef}).
                </p>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleDecision(item.id, 'approved')}
                  disabled={item.status === 'approved'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: '#EF4444',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.4rem 0.8rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: item.status === 'approved' ? 'not-allowed' : 'pointer',
                    opacity: item.status === 'approved' ? 0.6 : 1,
                  }}
                >
                  <CheckCircle2 size={15} />
                  {isRtl ? 'اعتماد وإرسال' : 'Approve & Send'}
                  <Send size={13} />
                </button>

                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: bgCard,
                    color: textPrimary,
                    border: `1px solid ${borderCol}`,
                    borderRadius: '6px',
                    padding: '0.4rem 0.8rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Edit3 size={15} />
                  {isRtl ? 'تعديل' : 'Edit'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision(item.id, 'rejected')}
                  disabled={item.status === 'rejected'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: 'transparent',
                    color: '#EF4444',
                    border: '1px solid #EF4444',
                    borderRadius: '6px',
                    padding: '0.4rem 0.8rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: item.status === 'rejected' ? 'not-allowed' : 'pointer',
                    opacity: item.status === 'rejected' ? 0.6 : 1,
                  }}
                >
                  <XCircle size={15} />
                  {isRtl ? 'رفض' : 'Reject'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default NinaDraftApprovalPanel;
