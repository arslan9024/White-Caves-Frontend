import React from 'react';
import { Layers } from 'lucide-react';
import type { TowerFloor } from './hq.types';

interface FloorElevationRailProps {
  floors: readonly TowerFloor[];
  selectedFloorNumber: number;
  onSelectFloor: (floorNumber: number) => void;
}

export const FloorElevationRail: React.FC<FloorElevationRailProps> = ({
  floors,
  selectedFloorNumber,
  onSelectFloor,
}) => {
  return (
    <aside
      data-testid="floor-elevation-rail"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4"
    >
      <div className="flex items-center gap-2 mb-3">
        <Layers className="h-4 w-4 text-[#E31E24]" />
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          13-Floor Elevation Stack
        </h2>
      </div>
      <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
        {floors.map(floor => {
          const isSelected = floor.floorNumber === selectedFloorNumber;
          return (
            <button
              key={floor.floorNumber}
              type="button"
              data-testid={`floor-btn-${floor.floorNumber}`}
              onClick={() => onSelectFloor(floor.floorNumber)}
              className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#E31E24] bg-[#E31E24]/10 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>
                  F{String(floor.floorNumber).padStart(2, '0')} · {floor.code}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {floor.headcount} staff
                </span>
              </div>
              <div className="text-xs truncate mt-0.5">{floor.departmentName}</div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
