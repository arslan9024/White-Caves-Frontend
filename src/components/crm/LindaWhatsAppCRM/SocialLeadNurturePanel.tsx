import React, { useEffect, useState } from 'react';
import { MessageSquare, UserCheck, CalendarCheck, ShieldCheck } from 'lucide-react';

export type NurtureStage =
  | 'STAGE_1_CLUSTER_PREFERENCE'
  | 'STAGE_2_BUDGET_FINANCE'
  | 'STAGE_3_VIEWING_SLOTS'
  | 'CONFIRMED'
  | 'HANDED_OFF';

export interface SocialNurtureItem {
  readonly sessionId: string;
  readonly prospectName: string;
  readonly utmCampaign: string;
  readonly clusterName: string;
  readonly stage: NurtureStage;
  readonly qualificationScore: number;
  readonly viewingId?: string;
}

export interface SocialLeadNurturePanelProps {
  readonly sessions?: readonly SocialNurtureItem[];
  readonly onHandoff?: (sessionId: string) => void | Promise<void>;
}

const STAGE_LABELS: Record<NurtureStage, string> = {
  STAGE_1_CLUSTER_PREFERENCE: '1. Cluster & Bedrooms',
  STAGE_2_BUDGET_FINANCE: '2. Budget & Cheques',
  STAGE_3_VIEWING_SLOTS: '3. Viewing Slots',
  CONFIRMED: 'Viewing Confirmed',
  HANDED_OFF: 'Agent Handed Off',
};

/**
 * 1.1 Floor 01 Concierge Panel: Active WhatsApp Linda Social Nurturing
 * Displays qualification stage, AEG-043-P compliance badge, and 1-click handoff.
 */
export const SocialLeadNurturePanel: React.FC<SocialLeadNurturePanelProps> = ({
  sessions: propSessions,
  onHandoff,
}) => {
  const [fetchedSessions, setFetchedSessions] = useState<readonly SocialNurtureItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (propSessions !== undefined) return;
    let cancelled = false;
    setLoading(true);
    fetch('/api/concierge/social/sessions', { credentials: 'include' })
      .then(res => (res.ok ? res.json() : { data: [] }))
      .then(body => {
        if (!cancelled && Array.isArray(body?.data)) {
          setFetchedSessions(body.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [propSessions]);

  const sessions = propSessions ?? fetchedSessions;

  const handleHandoff = async (sessionId: string) => {
    if (onHandoff) {
      await onHandoff(sessionId);
      return;
    }
    const res = await fetch('/api/concierge/social/handoff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ sessionId }),
    });
    if (res.ok) {
      setFetchedSessions(prev =>
        prev.map(item => (item.sessionId === sessionId ? { ...item, stage: 'HANDED_OFF' } : item))
      );
    }
  };
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-red-500" />
          <h2 className="text-base font-semibold text-slate-900">
            Floor 01 · WhatsApp Linda Social Nurturing
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          AEG-043-P Masked
        </span>
      </header>

      {loading && sessions.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Loading social-to-WhatsApp nurturing conversations...
        </p>
      ) : sessions.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No active social-to-WhatsApp nurturing conversations.
        </p>
      ) : (
        <ul className="space-y-3">
          {sessions.map(item => (
            <li
              key={item.sessionId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{item.prospectName}</span>
                  <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">
                    {item.utmCampaign}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {item.clusterName} · {STAGE_LABELS[item.stage]} · Score {item.qualificationScore}
                  /100
                </p>
              </div>

              <div className="flex items-center gap-2">
                {item.viewingId ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <CalendarCheck className="h-3.5 w-3.5" />
                    Booked
                  </span>
                ) : null}

                <button
                  type="button"
                  disabled={item.stage === 'HANDED_OFF'}
                  onClick={() => void handleHandoff(item.sessionId)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {item.stage === 'HANDED_OFF' ? 'Handed Off' : '1-Click Handoff'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
