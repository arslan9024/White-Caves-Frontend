import React, { useState } from 'react';
import { Handshake, CheckCircle2 } from 'lucide-react';
import {
  approveFormIForLead,
  CO_BROKING_SUPERVISOR,
  type CoBrokingLead,
} from './CoBrokingA2AHub.logic';

export interface CoBrokingA2AHubViewProps {
  initialLeads: CoBrokingLead[];
}

export const CoBrokingA2AHubView: React.FC<CoBrokingA2AHubViewProps> = ({ initialLeads }) => {
  const [leads, setLeads] = useState<CoBrokingLead[]>(initialLeads);

  const handleApproveFormI = (id: string) => {
    setLeads(prev => prev.map(l => (l.id === id ? approveFormIForLead(l) : l)));
  };

  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Handshake className="w-5 h-5 text-[var(--wc-red)]" />
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              A2A Co-Broking (Agent D2) — {CO_BROKING_SUPERVISOR.name}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Seat {CO_BROKING_SUPERVISOR.seatCode} · {CO_BROKING_SUPERVISOR.commissionSplit} Form I
              Split (Isolated from Linda)
            </p>
          </div>
        </div>
      </header>

      <div className="space-y-2">
        {leads.map(lead => (
          <div
            key={lead.id}
            className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {lead.agentD2Name} ({lead.agencyName})
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                {lead.intent} · {lead.bedrooms}BR {lead.cluster} · AED{' '}
                {lead.budgetAed.toLocaleString('en-AE')}
              </div>
            </div>
            {lead.formIApproved ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> Form I Approved
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleApproveFormI(lead.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--wc-red)] text-white"
              >
                Approve &amp; Send Form I
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default CoBrokingA2AHubView;
