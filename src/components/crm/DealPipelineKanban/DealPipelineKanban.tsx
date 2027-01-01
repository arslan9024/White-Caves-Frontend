import React, { useState, useCallback, useMemo } from 'react';
import { ArrowLeft, ArrowRight, AlertCircle, Kanban, Loader2 } from 'lucide-react';
import { DEAL_PIPELINE_COPY, DEAL_PIPELINE_STAGES } from './dealPipeline.constants';
import { INITIAL_PIPELINE_DEALS } from './dealPipeline.data';
import {
  commitDealMove,
  createInitialPipelineState,
  getAdjacentStage,
  groupDealsByStage,
  moveDealOptimistic,
  rollbackDealMove,
} from './dealPipeline.fp';
import type { DealStageId, PipelineDeal } from './dealPipeline.types';
import {
  buildTmsHandoffTasksForStage,
  DEAL_PIPELINE_SUPERVISOR_ROUTES,
  getPipelineChecklistForCategory,
  resolveDealPipelineSupervisor,
  type TmsHandoffTask,
} from './dealPipelineRouting.fp';

export interface DealPipelineKanbanProps {
  initialDeals?: readonly PipelineDeal[];
  onPersistMove?: (dealId: string, toStage: DealStageId) => Promise<void>;
  onDispatchTmsHandoff?: (tasks: readonly TmsHandoffTask[]) => Promise<void>;
}

export const DealPipelineKanban: React.FC<DealPipelineKanbanProps> = ({
  initialDeals = INITIAL_PIPELINE_DEALS,
  onPersistMove,
  onDispatchTmsHandoff,
}) => {
  const [pipeline, setPipeline] = useState(() => createInitialPipelineState(initialDeals));
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const visibleDeals = useMemo(
    () =>
      selectedCategory === 'ALL'
        ? pipeline.deals
        : pipeline.deals.filter(d => d.pipelineCategory === selectedCategory),
    [pipeline.deals, selectedCategory]
  );

  const groupedDeals = useMemo(() => groupDealsByStage(visibleDeals), [visibleDeals]);

  const handleMove = useCallback(
    async (dealId: string, toStage: DealStageId) => {
      const timestamp = new Date().toISOString();
      setPipeline(prev => moveDealOptimistic(prev, dealId, toStage, timestamp).state);

      if (!onPersistMove) {
        setPipeline(prev => commitDealMove(prev, dealId).state);
        return;
      }

      try {
        await onPersistMove(dealId, toStage);
        setPipeline(prev => commitDealMove(prev, dealId).state);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to sync deal stage';
        setPipeline(prev => rollbackDealMove(prev, dealId, message).state);
      }
    },
    [onPersistMove]
  );

  return (
    <section
      data-testid="deal-pipeline-kanban"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Kanban className="h-5 w-5 text-red-500" />
            {DEAL_PIPELINE_COPY.title}
          </h2>
          <p className="text-xs text-slate-500">{DEAL_PIPELINE_COPY.subtitle}</p>
        </div>
        <select
          aria-label="Filter by real estate pipeline"
          data-testid="pipeline-category-filter"
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="ALL">All 9 Pipelines</option>
          {Object.keys(DEAL_PIPELINE_SUPERVISOR_ROUTES).map(cat => (
            <option key={cat} value={cat}>
              {cat.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </header>

      {pipeline.lastError && (
        <div
          role="alert"
          data-testid="pipeline-error-banner"
          className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{pipeline.lastError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {DEAL_PIPELINE_STAGES.map(stage => {
          const deals = groupedDeals[stage.id];
          return (
            <div
              key={stage.id}
              data-testid={`kanban-stage-${stage.id}`}
              className={`rounded-lg border p-3 ${stage.accentClass}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {stage.label}
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600">
                  {deals.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {deals.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">
                    {DEAL_PIPELINE_COPY.emptyStageLabel}
                  </p>
                ) : (
                  deals.map(deal => {
                    const prevStage = getAdjacentStage(deal.stage, 'prev');
                    const nextStage = getAdjacentStage(deal.stage, 'next');
                    const isPending = Boolean(pipeline.pendingTransitions[deal.id]);
                    const supervisorRoute = deal.pipelineCategory
                      ? resolveDealPipelineSupervisor(deal.pipelineCategory).data
                      : undefined;

                    return (
                      <article
                        key={deal.id}
                        data-testid={`deal-card-${deal.id}`}
                        className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{deal.title}</h3>
                          {isPending && (
                            <Loader2
                              aria-label={DEAL_PIPELINE_COPY.syncingLabel}
                              className="h-3.5 w-3.5 shrink-0 animate-spin text-slate-400"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">{deal.clientName}</p>
                        {supervisorRoute && (
                          <div className="mt-1 space-y-1">
                            <span
                              data-testid={`deal-supervisor-${deal.id}`}
                              className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
                            >
                              {supervisorRoute.supervisorHandle} · {supervisorRoute.supervisorId}
                            </span>
                            {deal.pipelineCategory?.includes('COMMERCIAL') && (
                              <span className="ml-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                5% VAT
                              </span>
                            )}
                            {deal.pipelineCategory?.includes('OFF_PLAN') && (
                              <span className="ml-1 inline-block rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                                4% DLD + Oqood
                              </span>
                            )}
                            {deal.pipelineCategory && (
                              <ul className="list-inside list-disc text-[10px] text-slate-500">
                                {getPipelineChecklistForCategory(deal.pipelineCategory).items.map(
                                  item => (
                                    <li key={item}>{item}</li>
                                  )
                                )}
                              </ul>
                            )}
                          </div>
                        )}
                        <p className="mt-1 text-xs font-semibold text-slate-800">
                          {DEAL_PIPELINE_COPY.currencyCode} {deal.valueAed.toLocaleString('en-US')}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            disabled={!prevStage || isPending}
                            onClick={() => prevStage && void handleMove(deal.id, prevStage)}
                            data-testid={`deal-back-${deal.id}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                          >
                            <ArrowLeft className="h-3 w-3" />
                            {DEAL_PIPELINE_COPY.moveBackLabel}
                          </button>
                          <button
                            type="button"
                            disabled={!nextStage || isPending}
                            onClick={() => nextStage && void handleMove(deal.id, nextStage)}
                            data-testid={`deal-advance-${deal.id}`}
                            className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                          >
                            {DEAL_PIPELINE_COPY.moveForwardLabel}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DealPipelineKanban;
