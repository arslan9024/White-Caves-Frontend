import React from 'react';
import { Wrench } from 'lucide-react';
import { MOLLAK_STAGES, type MollakTicket } from './MollakMaintenanceKanban.logic';

export interface MollakMaintenanceKanbanViewProps {
  tickets: MollakTicket[];
}

export const MollakMaintenanceKanbanView: React.FC<MollakMaintenanceKanbanViewProps> = ({
  tickets,
}) => (
  <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
    <header className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
      <Wrench className="w-5 h-5 text-[var(--wc-red)]" />
      <h2 className="text-base font-bold text-[var(--text-primary)]">
        DAMAC Living / Mollak Maintenance &amp; Gate-Pass Kanban
      </h2>
    </header>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      {MOLLAK_STAGES.map(stage => (
        <div
          key={stage}
          className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2"
        >
          <div className="text-xs font-bold text-[var(--text-primary)]">{stage}</div>
          {tickets
            .filter(t => t.stage === stage)
            .map(t => (
              <div
                key={t.id}
                className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
              >
                <div className="font-semibold">{t.type}</div>
                <div className="text-[var(--text-muted)]">
                  {t.cluster} {t.quoteAed ? `· AED ${t.quoteAed.toLocaleString('en-AE')}` : ''}
                </div>
              </div>
            ))}
        </div>
      ))}
    </div>
  </section>
);

export default MollakMaintenanceKanbanView;
