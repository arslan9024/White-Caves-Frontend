import React, { memo, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, FolderTree, ShieldCheck, Smartphone } from 'lucide-react';
import { apiClient } from '../../utils/apiClient';
import { CANONICAL_PORTS } from '../../../shared/contracts/ports.constants';

interface ScopedSummary {
  actorRole: string;
  scope: 'ALL_COMPANY_INVENTORY' | 'AGENT_DISCOVERED_ONLY';
  total: number;
}

interface CalendarStatus {
  accessible: boolean;
  calendarId?: string;
  serviceAccountEmail?: string;
  actionRequired?: string;
}

const TENANCY_CLOSING_STAGES = [
  '1. Hunter SIMs Outreach (9 SIMs)',
  '2. Mary Vault + Drive Formula',
  '3. MD Primary Master Call/Meet',
  '4. Live Price & Status Update',
  '5. Tenant Viewing (MD Calendar)',
  '6. Offer & Landlord Approval',
  '7. Cheques & Fees FIRST',
  '8. Tenant Signs FIRST',
  '9. Payment Clearance Gate',
  '10. Landlord Countersigns',
  '11. Ejari + DEWA PDF (Self/VIP)',
  '12. Active + 90d RERA Renewal',
];

export const MaryInventoryRbacBar = memo(() => {
  const [scoped, setScoped] = useState<ScopedSummary | null>(null);
  const [calStatus, setCalStatus] = useState<CalendarStatus | null>(null);
  const [showStages, setShowStages] = useState(false);

  useEffect(() => {
    void apiClient
      .get('/leasing-formula/inventory/scoped')
      .then((res: unknown) => {
        const d = (res as { data?: ScopedSummary })?.data;
        if (d) setScoped(d);
      })
      .catch(() => {});
  }, []);

  const checkCalendar = async () => {
    try {
      const res = (await apiClient.get('/leasing-formula/calendar/status')) as {
        data?: CalendarStatus;
      };
      if (res?.data) setCalStatus(res.data);
    } catch {
      setCalStatus({
        accessible: false,
        actionRequired: `Verify server :${CANONICAL_PORTS.server} is running.`,
      });
    }
  };

  const isAllScope = !scoped || scoped.scope === 'ALL_COMPANY_INVENTORY';

  return (
    <section
      className="bg-slate-900 text-slate-50 border border-slate-800 rounded-xl px-4 py-3.5 mb-4"
      data-testid="mary-inventory-rbac-bar"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              isAllScope
                ? 'bg-red-500/15 border-red-500 text-red-300'
                : 'bg-sky-400/15 border-sky-400 text-sky-300'
            }`}
          >
            <ShieldCheck size={13} />
            {isAllScope
              ? `MD / Manager Scope: ALL Company Inventory (${scoped?.total ?? 'Live'})`
              : `Agent Scope: My Discovered Inventory (${scoped?.total ?? 0})`}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Smartphone size={12} color="#25D366" />
            Multi-SIM Policy: Hunter SIMs (Discovery) → Primary Master (+971505760056) Follow-Up •
            8-Tier: MD Arslan Malik → Zoe → Dir Clara → Mgr Daisy → 12 AMs → 108 Sups → 1 TL → 10
            Agents
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => void checkCalendar()}
            className="inline-flex items-center gap-1 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
          >
            <Calendar size={12} /> MD Calendar Check
          </button>
          <button
            type="button"
            onClick={() => setShowStages(v => !v)}
            className="inline-flex items-center gap-1 bg-red-500 border-0 text-white rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer"
          >
            <FolderTree size={12} />{' '}
            {showStages ? 'Hide 12-Stage Formula' : '12-Stage Leasing Formula'}
          </button>
        </div>
      </div>

      {calStatus && (
        <div
          className={`mt-2.5 px-3 py-2 rounded-lg text-[11px] border ${
            calStatus.accessible
              ? 'bg-emerald-500/10 border-emerald-500'
              : 'bg-amber-500/10 border-amber-500'
          }`}
        >
          {calStatus.accessible
            ? `✓ MD Google Calendar Connected (${calStatus.calendarId}) via ${calStatus.serviceAccountEmail}`
            : `Calendar Share Needed: ${calStatus.actionRequired}`}
        </div>
      )}

      {showStages && (
        <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-1.5">
          {TENANCY_CLOSING_STAGES.map(stage => (
            <div
              key={stage}
              className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-md text-[11px] text-slate-200"
            >
              <CheckCircle2 size={12} color="#10B981" />
              <span>{stage}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
});

MaryInventoryRbacBar.displayName = 'MaryInventoryRbacBar';
export default MaryInventoryRbacBar;
