import React from 'react';
import { Brain, Cpu, Sparkles } from 'lucide-react';

export interface AuroraEulerCouncilNodeProps {
  readonly solvedCount?: number;
  readonly activeDomain?: string;
}

export const AuroraEulerCouncilNode: React.FC<AuroraEulerCouncilNodeProps> = ({
  solvedCount = 108,
  activeDomain = 'Number Theory & Graph Optimization',
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Aurora — Project Euler Council
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-red-500" /> {solvedCount} Benchmarks
        </span>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
        <Cpu className="h-3.5 w-3.5 text-slate-400" />
        Active Specialization: {activeDomain}
      </p>
    </div>
  );
};
