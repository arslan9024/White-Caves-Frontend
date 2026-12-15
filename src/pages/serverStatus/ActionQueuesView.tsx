// src/pages/serverStatus/ActionQueuesView.tsx
import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Layers,
  ListOrdered,
  Play,
  RotateCcw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import {
  dequeueNextAction,
  getMdEscalationItems,
  seedStandardWorkflowQueues,
  type ExecutionAuthority,
  type FIFOQueueState,
  type QueuedAction,
} from '../../../shared/domain/whiteCavesActionQueues.fp';

type ViewMode = 'queued' | 'list';

function AuthorityBadge({ authority }: { authority: ExecutionAuthority }) {
  if (authority === 'MD_FLOOR_13_APPROVAL') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-950/60 px-2 py-0.5 text-[11px] font-medium text-[#EF4444]">
        <ShieldAlert className="w-3 h-3" />
        MD Floor 13
      </span>
    );
  }
  if (authority === 'ZOE_AICC_SANCTUM') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
        <Bot className="w-3 h-3" />
        Zoe (AICCSanctum)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
      <UserCheck className="w-3 h-3" />
      Human (TheHub)
    </span>
  );
}

export const ActionQueuesView: React.FC = () => {
  const [queues, setQueues] = useState<FIFOQueueState[]>(() => {
    const { leadQ, verifyQ, dealQ } = seedStandardWorkflowQueues();
    return [leadQ, verifyQ, dealQ];
  });
  const [viewMode, setViewMode] = useState<ViewMode>('queued');
  const [lastDequeued, setLastDequeued] = useState<QueuedAction | null>(null);

  const mdEscalations = useMemo(() => getMdEscalationItems(queues), [queues]);
  const allActions = useMemo(() => queues.flatMap(q => q.items), [queues]);

  const handleDequeue = (queueName: FIFOQueueState['queueName']) => {
    setQueues(prev =>
      prev.map(q => {
        if (q.queueName !== queueName) return q;
        const { nextAction, remainingQueue } = dequeueNextAction(q);
        if (nextAction) setLastDequeued(nextAction);
        return remainingQueue;
      })
    );
  };

  const handleReset = () => {
    const { leadQ, verifyQ, dealQ } = seedStandardWorkflowQueues();
    setQueues([leadQ, verifyQ, dealQ]);
    setLastDequeued(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-[#EF4444]" />
            Action Queues (FIFO)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {allActions.length} queued actions across {queues.length} pipelines ·{' '}
            {mdEscalations.length} requiring MD Floor 13 sign-off
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('queued')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'queued'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Queued (FIFO)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              Flat List
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Seed
          </button>
        </div>
      </div>

      {lastDequeued && (
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <span>
            Dequeued <strong>{lastDequeued.actionId}</strong> ({lastDequeued.actionName}) from{' '}
            <code className="font-mono">{lastDequeued.queue}</code>
          </span>
          <span className="text-[11px] opacity-75">Step #{lastDequeued.sequenceStep}</span>
        </div>
      )}

      {viewMode === 'queued' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {queues.map(q => (
            <div
              key={q.queueName}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col"
            >
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-xs font-bold tracking-wide text-slate-900 dark:text-white font-mono">
                    {q.queueName}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {q.items.length} pending · {q.completedCount} completed
                  </p>
                </div>
                <button
                  type="button"
                  disabled={q.items.length === 0}
                  onClick={() => handleDequeue(q.queueName)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#EF4444] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Play className="w-3 h-3" />
                  Dequeue
                </button>
              </div>

              <div className="p-3 space-y-2.5 flex-1">
                {q.items.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">
                    Queue empty
                  </p>
                ) : (
                  q.items.map((item, idx) => (
                    <div
                      key={item.actionId}
                      className={`rounded-lg border p-3 text-xs space-y-2 ${
                        idx === 0
                          ? 'border-[#EF4444]/50 bg-red-50/40 dark:bg-red-950/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          #{item.sequenceStep} · {item.actionId}
                        </span>
                        {idx === 0 && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#EF4444]">
                            HEAD
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 break-all">
                        {item.actionName}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                        <AuthorityBadge authority={item.authority} />
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          <ArrowRight className="w-3 h-3" />
                          {item.targetTreeNodeId}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5 font-medium">Step</th>
                <th className="px-4 py-2.5 font-medium">Action ID</th>
                <th className="px-4 py-2.5 font-medium">Queue</th>
                <th className="px-4 py-2.5 font-medium">Action</th>
                <th className="px-4 py-2.5 font-medium">Target Node</th>
                <th className="px-4 py-2.5 font-medium">Authority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {allActions.map(item => (
                <tr key={item.actionId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-mono text-slate-500">#{item.sequenceStep}</td>
                  <td className="px-4 py-2.5 font-mono font-semibold text-slate-900 dark:text-white">
                    {item.actionId}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {item.queue}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    {item.actionName}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {item.targetTreeNodeId}
                  </td>
                  <td className="px-4 py-2.5">
                    <AuthorityBadge authority={item.authority} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
