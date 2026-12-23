import React from 'react';
import { CheckSquare, ShieldCheck, UserCheck } from 'lucide-react';
import type { TowerFloor } from './hq.types';

interface FloorDirectorStageProps {
  floor: TowerFloor;
}

export const FloorDirectorStage: React.FC<FloorDirectorStageProps> = ({ floor }) => {
  return (
    <section
      data-testid="floor-director-stage"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <UserCheck className="h-5 w-5 text-[#E31E24]" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[#E31E24]">
              Floor {floor.floorNumber} · {floor.code}
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {floor.directorName} — {floor.directorTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{floor.departmentName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>SLA {floor.compliancePct}%</span>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
          9-Squad Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {floor.squads.map(squad => (
            <div
              key={squad.squadCode}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {squad.squadCode}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {squad.supervisorName}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold">
                <span className="text-slate-600 dark:text-slate-300">
                  {squad.activeTasks} tasks
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {squad.slaCompliancePct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
          Active RUP Tasks
        </h3>
        <div className="space-y-2">
          {floor.rupTasks.map(task => (
            <div
              key={task.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <CheckSquare className="h-4 w-4 text-[#E31E24]" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    {task.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Actor: {task.actor}
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                {task.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
