import React, { FC } from 'react';
import { Building2 } from 'lucide-react';

export interface HubFloor {
  readonly floorNumber: number;
  readonly code: string;
  readonly name: string;
  readonly director: string;
  readonly activeDeals: number;
}

export interface IsometricHubTowerProps {
  readonly floors: readonly HubFloor[];
  readonly selectedFloor: number;
  readonly onSelectFloor: (floorNumber: number) => void;
}

export const DEFAULT_HUB_FLOORS: readonly HubFloor[] = [
  { floorNumber: 13, code: 'MD-13', name: 'MD Sovereign Office', director: 'Arslan Malik', activeDeals: 12 },
  { floorNumber: 10, code: 'FIN-10', name: 'Finance & Treasury', director: 'Finance Director', activeDeals: 8 },
  { floorNumber: 7, code: 'INV-07', name: 'Inventory & Listings', director: 'Mary', activeDeals: 19 },
  { floorNumber: 6, code: 'SLS-06', name: 'Sales & Leasing', director: 'Claire Sinclair & Victoria Sterling', activeDeals: 38 },
  { floorNumber: 5, code: 'TECH-05', name: 'Technology & Systems', director: 'Tech Lead', activeDeals: 4 },
  { floorNumber: 2, code: 'MKT-02', name: 'Marketing & Brand', director: 'Yamina Belkasem & Dina Colson', activeDeals: 11 },
  { floorNumber: 1, code: 'CX-01', name: 'Client Experience', director: 'CX Lead', activeDeals: 15 },
];

export const IsometricHubTower: FC<IsometricHubTowerProps> = ({
  floors,
  selectedFloor,
  onSelectFloor,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <Building2 className="h-4 w-4 text-[#E31E24]" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          The Hub — 13-Floor Elevation Stack
        </h2>
      </div>

      <div className="flex flex-col gap-2" role="listbox" aria-label="White Caves 13-Floor Tower">
        {floors.map(floor => {
          const isMd = floor.floorNumber === 13;
          const isSelected = floor.floorNumber === selectedFloor;
          return (
            <button
              key={floor.floorNumber}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectFloor(floor.floorNumber)}
              className={`group flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-transform duration-150 hover:-translate-y-0.5 ${
                isMd
                  ? 'border-[#E31E24] bg-[#E31E24] text-white'
                  : isSelected
                  ? 'border-[#E31E24] bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold">F{floor.floorNumber}</span>
                <div>
                  <p className="text-xs font-semibold">{floor.name}</p>
                  <p className={`text-[11px] ${isMd ? 'text-red-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {floor.director}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isMd
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {floor.activeDeals} deals
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
