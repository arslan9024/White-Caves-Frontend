/**
 * SanctumDelegationPanel.tsx — Extracted Live Sanctum Delegation Chain Panel
 * Keeps View.tsx strictly under 350 lines per AEGIS Single Purpose File Law (AEG-042).
 */

import React, { FC, useEffect, useState } from 'react';
import {
  dispatchRemoteAgentTask,
  fetchAgentTelemetry,
  type RemoteAgentTelemetry,
} from './zoeAgenticWorkflow';

export interface DelegationItem {
  id: string;
  taskId: string;
  targetAgent: string;
  chain: string[];
  status: string;
}

export const SanctumDelegationPanel: FC<{ delegations: DelegationItem[] }> = ({ delegations }) => {
  const [telemetry, setTelemetry] = useState<Record<string, RemoteAgentTelemetry>>({});
  const [dispatchingDept, setDispatchingDept] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAgentTelemetry()
      .then(res => {
        if (!active) return;
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Failed to load agent telemetry');
          return;
        }
        setErrorMessage(null);
        if (res.telemetry) {
          setTelemetry(res.telemetry);
        }
      })
      .catch(err => {
        if (active) {
          setErrorMessage(err instanceof Error ? err.message : 'Unable to reach agent telemetry');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDispatch = async (deptCode: string, taskType: string) => {
    setDispatchingDept(deptCode);
    setErrorMessage(null);
    try {
      const res = await dispatchRemoteAgentTask(deptCode, taskType, {
        source: 'AICC-Sanctum',
        triggeredAt: new Date().toISOString(),
      });
      if (!res.ok) {
        setErrorMessage(res.error ?? `Failed to dispatch task to ${deptCode}`);
      }
      if (res.allTelemetry) {
        setTelemetry(res.allTelemetry);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : `Dispatch failed for ${deptCode}`);
    } finally {
      setDispatchingDept(null);
    }
  };

  return (
    <div className="mt-4 p-4 rounded-xl border border-slate-800 bg-[#1E293B]/40">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Live Sanctum Delegation Chain
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleDispatch('DEPT-08', 'send_campaign')}
            disabled={dispatchingDept === 'DEPT-08'}
            className="px-2 py-1 rounded bg-red-500/20 border border-red-500/40 text-[10px] font-semibold text-red-300 hover:bg-red-500/30 disabled:opacity-50"
          >
            {dispatchingDept === 'DEPT-08' ? 'Dispatching...' : 'Ping Linda (DEPT-08)'}
          </button>
          <button
            type="button"
            onClick={() => void handleDispatch('DEPT-03', 'match_tenant')}
            disabled={dispatchingDept === 'DEPT-03'}
            className="px-2 py-1 rounded bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-50"
          >
            {dispatchingDept === 'DEPT-03' ? 'Dispatching...' : 'Ping Daisy (DEPT-03)'}
          </button>
        </div>
      </div>
      {errorMessage && (
        <div
          role="alert"
          className="mb-3 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300"
        >
          {errorMessage}
        </div>
      )}
      {Object.keys(telemetry).length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-3 text-[11px]">
          {Object.entries(telemetry).map(([dept, stats]) => (
            <div
              key={dept}
              className="px-2.5 py-1.5 rounded bg-slate-900/70 border border-slate-800 flex items-center justify-between"
            >
              <span className="font-mono text-slate-300 font-semibold">{dept}</span>
              <span className="text-slate-400">
                Executed: <strong className="text-white">{stats.tasksExecuted}</strong> · Avg:{' '}
                <strong className="text-emerald-400">
                  {(Number.isFinite(Number(stats.avgLatencyMs))
                    ? Number(stats.avgLatencyMs)
                    : 0
                  ).toFixed(1)}
                  ms
                </strong>
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-2">
        {delegations.map(del => (
          <div
            key={del.id}
            className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-red-400 font-bold">{del.taskId}</span>
              <span className="text-slate-300">
                Target: <strong className="text-white">{del.targetAgent}</strong>
              </span>
              <span className="text-slate-500">Chain: {del.chain.join(' → ')}</span>
            </div>
            <span className="text-emerald-400 font-semibold">{del.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SanctumDelegationPanel;
