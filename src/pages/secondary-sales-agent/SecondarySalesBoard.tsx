/**
 * @file src/pages/secondary-sales-agent/SecondarySalesBoard.tsx
 * @description 8-stage Secondary Sales pipeline board + backward-compatible legacy 5-stage property board.
 * @compliance AEG-042 (< 350 lines), whitecaves-ui-library (lucide-react only, zero inline styles)
 */

import React, { FC } from 'react';
import { ArrowRight, Building, CheckCircle2, Layers, MapPin } from 'lucide-react';
import { SECONDARY_SALES_STAGES } from '../../../shared/contracts/secondarySales.constants';
import type {
  SecondarySaleDealDto,
  SecondarySaleStage,
} from '../../../shared/contracts/secondarySales.types';
import type { LegacySalesProperty } from './secondarySales.service';

interface SecondarySalesBoardProps {
  deals: readonly SecondarySaleDealDto[];
  selectedDealId: string | null;
  onSelectDeal: (dealId: string) => void;
  onTransitionDealStage: (dealId: string, targetStage: SecondarySaleStage) => Promise<void>;
  legacyProperties: readonly LegacySalesProperty[];
  onLegacyStageChange: (id: string, newStage: string) => Promise<void>;
}

const LEGACY_COLUMNS = [
  { id: 'listed', title: 'Listed (Active)' },
  { id: 'form_a_b_signed', title: 'Form A & B Signed' },
  { id: 'form_f_mou', title: 'Form F (MOU)' },
  { id: 'noc_pending', title: 'NOC Pending' },
  { id: 'dld_transfer', title: 'DLD Transfer' },
] as const;

function resolveNextStageOption(deal: SecondarySaleDealDto): {
  stage: SecondarySaleStage;
  label: string;
} | null {
  const idx = SECONDARY_SALES_STAGES.findIndex(s => s.stage === deal.stage);
  if (idx < 0 || idx >= SECONDARY_SALES_STAGES.length - 1) return null;
  if (
    deal.businessActivity === 'OFF_PLAN_PRIMARY' &&
    deal.stage === 'DEVELOPER_NOC_AND_CLEARANCES'
  ) {
    return {
      stage: 'FINANCE_VAT_AND_COMMISSION_CLEARANCE',
      label: 'Bypass Trustee → Stage 7 VAT',
    };
  }
  const next = SECONDARY_SALES_STAGES[idx + 1];
  return { stage: next.stage, label: `Advance → Stage ${next.stageNumber}` };
}

export const SecondarySalesBoard: FC<SecondarySalesBoardProps> = ({
  deals,
  selectedDealId,
  onSelectDeal,
  onTransitionDealStage,
  legacyProperties,
  onLegacyStageChange,
}) => {
  return (
    <div>
      <h2 className="ssp-section-heading">
        <Layers size={16} aria-hidden="true" /> 8-Stage Transaction Board
      </h2>
      <div className="ssp-board" data-testid="secondary-sales-8-stage-board">
        {SECONDARY_SALES_STAGES.map(stageMeta => {
          const stageDeals = deals.filter(d => d.stage === stageMeta.stage);
          return (
            <section
              key={stageMeta.stage}
              className="ssp-column"
              data-testid={`stage-column-${stageMeta.stage}`}
              aria-label={`Stage ${stageMeta.stageNumber}: ${stageMeta.label}`}
            >
              <div className="ssp-column-header">
                <h3 className="ssp-column-title">
                  {stageMeta.stageNumber}. {stageMeta.label}
                </h3>
                <span
                  className="ssp-count-pill"
                  data-testid={`stage-count-${stageMeta.stageNumber}`}
                >
                  {stageDeals.length}
                </span>
              </div>

              {stageDeals.map(deal => {
                const nextAction = resolveNextStageOption(deal);
                const isSelected = deal.id === selectedDealId;
                return (
                  <article
                    key={deal.id}
                    className={`ssp-card ${isSelected ? 'ssp-card--selected' : ''}`}
                    data-testid={`deal-card-${deal.id}`}
                    onClick={() => onSelectDeal(deal.id)}
                  >
                    <div className="ssp-checklist-top">
                      <span className="ssp-badge ssp-badge--info">{deal.dealNumber}</span>
                      <span
                        className={`ssp-badge ${
                          deal.businessActivity === 'OFF_PLAN_PRIMARY'
                            ? 'ssp-badge--skipped'
                            : 'ssp-badge--passed'
                        }`}
                      >
                        {deal.businessActivity}
                      </span>
                    </div>
                    <h4 className="ssp-card-title">{deal.title}</h4>
                    <div className="ssp-card-meta">
                      <span>
                        <MapPin size={12} aria-hidden="true" /> {deal.location}
                      </span>
                      <span>AED {deal.salePriceAed.toLocaleString()}</span>
                      <span>
                        Supervisor: {deal.supervisorName} ({deal.supervisorCode})
                      </span>
                      <span>
                        Gate: {deal.gateEvaluation.passedCount}/9 Passed ·{' '}
                        {deal.gateEvaluation.skippedCount} Skipped
                      </span>
                    </div>
                    {nextAction ? (
                      <button
                        type="button"
                        className="ssp-btn ssp-btn--secondary ssp-btn--full"
                        onClick={e => {
                          e.stopPropagation();
                          void onTransitionDealStage(deal.id, nextAction.stage);
                        }}
                      >
                        <span>{nextAction.label}</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="ssp-badge ssp-badge--passed">
                        <CheckCircle2 size={12} aria-hidden="true" /> Immutable Completed
                      </span>
                    )}
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>

      {legacyProperties.length > 0 && (
        <section className="ssp-legacy-section" data-testid="legacy-sales-board">
          <h2 className="ssp-section-heading">
            <Building size={16} aria-hidden="true" /> Legacy Secondary Sales Inventory
          </h2>
          <div className="ssp-board">
            {LEGACY_COLUMNS.map(col => {
              const items = legacyProperties.filter(p => (p.inventoryStage || 'listed') === col.id);
              return (
                <div key={col.id} className="ssp-column">
                  <div className="ssp-column-header">
                    <h3 className="ssp-column-title">{col.title}</h3>
                    <span className="ssp-count-pill">{items.length}</span>
                  </div>
                  {items.map(p => (
                    <div key={p.id} className="ssp-card">
                      <h4 className="ssp-card-title">{p.title}</h4>
                      <div className="ssp-card-meta">
                        <span>AED {p.price?.toLocaleString()}</span>
                        <span>{p.location}</span>
                      </div>
                      {col.id === 'listed' && (
                        <button
                          type="button"
                          className="ssp-btn ssp-btn--primary ssp-btn--full"
                          onClick={() => void onLegacyStageChange(p.id, 'form_a_b_signed')}
                        >
                          Forms A &amp; B Signed
                        </button>
                      )}
                      {col.id === 'form_a_b_signed' && (
                        <button
                          type="button"
                          className="ssp-btn ssp-btn--primary ssp-btn--full"
                          onClick={() => void onLegacyStageChange(p.id, 'form_f_mou')}
                        >
                          MOU (Form F) Signed
                        </button>
                      )}
                      {col.id === 'form_f_mou' && (
                        <button
                          type="button"
                          className="ssp-btn ssp-btn--secondary ssp-btn--full"
                          onClick={() => void onLegacyStageChange(p.id, 'noc_pending')}
                        >
                          Apply for NOC
                        </button>
                      )}
                      {col.id === 'noc_pending' && (
                        <button
                          type="button"
                          className="ssp-btn ssp-btn--success ssp-btn--full"
                          onClick={() => void onLegacyStageChange(p.id, 'dld_transfer')}
                        >
                          NOC Issued → DLD
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
