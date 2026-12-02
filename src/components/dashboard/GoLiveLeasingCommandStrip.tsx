import React, { FC, useState } from 'react';
import { AlertTriangle, Building2, CheckCircle2, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

type MatchPair = {
  id: string;
  tenantName: string;
  unitLabel: string;
  cluster: string;
  rentAed: number;
  score: number;
  criticVerifiedCopy: string;
};

type InferenceAlert = {
  id: string;
  kind: 'RERA_90D' | 'VACANCY_DRIFT';
  title: string;
  detail: string;
  urgency: number;
};

type HitlItem = {
  id: string;
  kind: 'COUNTER_OFFER' | 'DLD_TENANCY_DRAFT';
  tenantName: string;
  summary: string;
  status: 'PENDING' | 'APPROVED';
};

const INITIAL_MATCHES: MatchPair[] = [
  {
    id: 'm-1',
    tenantName: 'Tariq Al Mansoor',
    unitLabel: '2BR Marina Gate',
    cluster: 'Dubai Marina',
    rentAed: 165000,
    score: 96,
    criticVerifiedCopy:
      'Hi Tariq, we matched a 2BR in Dubai Marina at AED 165,000/yr (2 cheques). Ready to book a viewing this week?',
  },
  {
    id: 'm-2',
    tenantName: 'Elena Rostova',
    unitLabel: '1BR Creekside 18',
    cluster: 'Dubai Creek Harbour',
    rentAed: 115000,
    score: 91,
    criticVerifiedCopy:
      'Hi Elena, we matched a 1BR in Dubai Creek Harbour at AED 115,000/yr (4 cheques). Would you like a viewing slot?',
  },
];

const INITIAL_ALERTS: InferenceAlert[] = [
  {
    id: 'a-1',
    kind: 'RERA_90D',
    title: 'RERA 90-Day Notice Window (94d left)',
    detail: 'Unit JLT-Cluster-O: Eligible for +10% RERA slab (max AED 132,000).',
    urgency: 92,
  },
  {
    id: 'a-2',
    kind: 'VACANCY_DRIFT',
    title: 'Vacant > 18 Days — Price Drift',
    detail: 'Business Bay 1BR: Recommend AED 98,000 & 4 cheques.',
    urgency: 78,
  },
];

const INITIAL_HITL: HitlItem[] = [
  {
    id: 'h-1',
    kind: 'COUNTER_OFFER',
    tenantName: 'Tariq Al Mansoor',
    summary: 'Counter-offer: AED 160,000 in 2 cheques (Marina Gate 2BR)',
    status: 'PENDING',
  },
  {
    id: 'h-2',
    kind: 'DLD_TENANCY_DRAFT',
    tenantName: 'Omar Farooq',
    summary: 'DLD Tenancy + Form A/B overlay ready for MD sign-off',
    status: 'PENDING',
  },
];

export const GoLiveLeasingCommandStrip: FC = () => {
  const { isDark } = useTheme();
  const [sentIds, setSentIds] = useState<Record<string, boolean>>({});
  const [hitlItems, setHitlItems] = useState<HitlItem[]>(INITIAL_HITL);

  const cardBg = isDark
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subText = isDark ? 'text-slate-400' : 'text-slate-600';

  const handleSendMatch = (id: string) => {
    setSentIds(prev => ({ ...prev, [id]: true }));
  };

  const handleApproveHitl = (id: string) => {
    setHitlItems(prev =>
      prev.map(item => (item.id === id ? { ...item, status: 'APPROVED' } : item))
    );
  };

  return (
    <section
      aria-label="Go-Live Leasing Command Strip"
      className={`rounded-xl border p-4 mb-4 shadow-sm ${cardBg}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-red-500" />
          <h2 className="text-sm font-semibold tracking-tight">Go-Live Leasing Command Strip</h2>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
          <ShieldCheck className="w-3.5 h-3.5" />
          Critic &amp; AEG-043-P Active
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* 1. Top Matched Tenant <-> Unit Pairs */}
        <div className="rounded-lg border border-slate-200/60 dark:border-slate-800 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold mb-2">
            <Building2 className="w-3.5 h-3.5 text-red-500" />
            <span>Top Matched Tenant ↔ Unit Pairs</span>
          </div>
          <div className="space-y-2">
            {INITIAL_MATCHES.map(m => (
              <div key={m.id} className="rounded-md bg-slate-50 dark:bg-slate-800/60 p-2 text-xs">
                <div className="flex items-center justify-between font-medium">
                  <span>
                    {m.tenantName} → {m.unitLabel}
                  </span>
                  <span className="text-emerald-500 font-semibold">{m.score}%</span>
                </div>
                <p className={`mt-1 line-clamp-2 ${subText}`}>{m.criticVerifiedCopy}</p>
                <button
                  type="button"
                  onClick={() => handleSendMatch(m.id)}
                  disabled={Boolean(sentIds[m.id])}
                  className="mt-2 inline-flex items-center gap-1 rounded bg-red-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-600 disabled:opacity-50"
                >
                  <Send className="w-3 h-3" />
                  {sentIds[m.id] ? 'Sent (Critic Verified)' : 'Send Match on WhatsApp'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Active Inference Alerts */}
        <div className="rounded-lg border border-slate-200/60 dark:border-slate-800 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold mb-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span>Active Inference Alerts</span>
          </div>
          <div className="space-y-2">
            {INITIAL_ALERTS.map(a => (
              <div key={a.id} className="rounded-md bg-slate-50 dark:bg-slate-800/60 p-2 text-xs">
                <div className="flex items-center justify-between font-medium">
                  <span>{a.title}</span>
                  <span className="text-amber-500 font-semibold">{a.urgency}</span>
                </div>
                <p className={`mt-1 ${subText}`}>{a.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. 1-Click Approval Queue */}
        <div className="rounded-lg border border-slate-200/60 dark:border-slate-800 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>1-Click MD Approval Queue</span>
          </div>
          <div className="space-y-2">
            {hitlItems.map(item => (
              <div
                key={item.id}
                className="rounded-md bg-slate-50 dark:bg-slate-800/60 p-2 text-xs"
              >
                <div className="font-medium">
                  {item.tenantName} · <span className={subText}>{item.kind}</span>
                </div>
                <p className={`mt-1 ${subText}`}>{item.summary}</p>
                <button
                  type="button"
                  onClick={() => handleApproveHitl(item.id)}
                  disabled={item.status === 'APPROVED'}
                  className="mt-2 inline-flex items-center gap-1 rounded bg-slate-900 dark:bg-slate-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {item.status === 'APPROVED' ? 'Approved' : '1-Click Approve'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
