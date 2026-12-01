import React from 'react';
import { Clock, Kanban } from 'lucide-react';
import {
  isDealStalled,
  STAGE_WIP_LIMITS,
  sumStageCommissionAed,
  type DealStage,
  type LeasingDealCard,
} from './LeasingDealKanban.logic';

export interface LeasingDealKanbanViewProps {
  deals: LeasingDealCard[];
}

const STAGES: DealStage[] = ['QUALIFIED', 'VIEWING', 'OFFER', 'DLD_EJARI'];

export const LeasingDealKanbanView: React.FC<LeasingDealKanbanViewProps> = ({ deals }) => {
  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
      <header className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
        <Kanban className="w-5 h-5 text-[var(--wc-red)]" />
        <h2 className="text-base font-bold text-[var(--text-primary)]">Leasing Deal Kanban</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {STAGES.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage);
          const totalCommission = sumStageCommissionAed(deals, stage);
          const wipLimit = STAGE_WIP_LIMITS[stage];

          return (
            <div
              key={stage}
              className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{stage}</span>
                <span className="text-[var(--text-muted)]">
                  {stageDeals.length}/{wipLimit}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-[var(--wc-red)]">
                AED {totalCommission.toLocaleString('en-AE')}
              </div>
              <div className="space-y-2">
                {stageDeals.map(d => (
                  <div
                    key={d.id}
                    className="p-2.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs space-y-1"
                  >
                    <div className="font-semibold text-[var(--text-primary)]">{d.tenantName}</div>
                    <div className="text-[var(--text-secondary)]">{d.cluster}</div>
                    {isDealStalled(d.hoursInStage) && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--wc-red)]">
                        <Clock className="w-3 h-3" /> Stalled ({d.hoursInStage}h)
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default LeasingDealKanbanView;
