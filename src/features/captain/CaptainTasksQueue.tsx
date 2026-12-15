import React from 'react';
import { ClipboardList } from 'lucide-react';
import type { CaptainTaskItem } from './captain.types';
import { CAPTAIN_LABELS } from './captain.constants';

interface CaptainTasksQueueProps {
  tasks: CaptainTaskItem[];
}

export const CaptainTasksQueue: React.FC<CaptainTasksQueueProps> = ({ tasks }) => (
  <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="mb-4 flex items-center gap-2">
      <ClipboardList className="h-5 w-5 text-red-500" />
      <h2 className="text-lg font-semibold text-slate-900">{CAPTAIN_LABELS.tasksTitle}</h2>
    </div>
    {tasks.length === 0 ? (
      <p className="text-sm text-slate-500">{CAPTAIN_LABELS.noTasks}</p>
    ) : (
      <ul className="space-y-2">
        {tasks.map(task => (
          <li
            key={task.id}
            className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
          >
            <div>
              <div className="font-medium text-slate-900">{task.name}</div>
              <div className="text-xs text-slate-500">
                {task.community ?? 'DAMAC_HILLS_2'} • {task.dealType}
              </div>
            </div>
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              {task.status}
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
);
