import React, { FC } from 'react';
import { Users, Layers } from 'lucide-react';
import type { HubFloor } from './IsometricHubTower';

export interface FloorDetailInspectorProps {
  readonly floor: HubFloor;
  readonly onOpenRegistry: () => void;
}

export const FloorDetailInspector: FC<FloorDetailInspectorProps> = ({
  floor,
  onOpenRegistry,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <span className="font-mono text-xs font-semibold text-[#E31E24]">
            FLOOR {floor.floorNumber} · {floor.code}
          </span>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{floor.name}</h3>
        </div>
        <button
          type="button"
          onClick={onOpenRegistry}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Level 2 Registries</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Users className="h-3.5 w-3.5" />
            <span>Floor Director</span>
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
            {floor.director}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Deals</p>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
            {floor.activeDeals}
          </p>
        </div>
      </div>
    </div>
  );
};
