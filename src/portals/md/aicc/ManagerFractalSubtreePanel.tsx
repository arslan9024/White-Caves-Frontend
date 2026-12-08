/**
 * ManagerFractalSubtreePanel.tsx — Universal MESH_TOPOLOGY 12-AM -> 108-Supervisor Explorer
 * White Caves Real Estate LLC — Works for ALL 108 Existing Division Managers in AICC-Sanctum
 * Standard: AEGIS Canonical Single Purpose File Law (< 350 lines, AEG-042), Zero Inline CSS (AEG-056)
 */

import React, { FC, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Users, Layers } from 'lucide-react';
import {
  generateManagerFractalSubtree,
  MESH_TOPOLOGY_FRACTAL_CONSTANTS,
} from './formulas/meshFractalLoop.formula';
import { AssistantManagerResponsibilitiesCard } from './AssistantManagerResponsibilitiesCard';
import { SupervisorResponsibilitiesCard } from './SupervisorResponsibilitiesCard';

export interface ManagerFractalSubtreePanelProps {
  deptSlot: number; // 1..12
  managerSlot: number; // 1..9
  managerCode: string; // MGR-DD-M
  managerName: string;
  roleTitle: string;
  onSelectSupervisor?: (supId: string, supName: string) => void;
}

export const ManagerFractalSubtreePanel: FC<ManagerFractalSubtreePanelProps> = ({
  deptSlot,
  managerSlot,
  managerCode,
  managerName,
  roleTitle,
  onSelectSupervisor,
}) => {
  const [expandedAmId, setExpandedAmId] = useState<string | null>(null);
  const [selectedSupId, setSelectedSupId] = useState<string | null>(null);

  const assistantManagers = useMemo(
    () => generateManagerFractalSubtree(deptSlot, managerSlot, managerName.replace(/^AI\s+/i, '')),
    [deptSlot, managerSlot, managerName]
  );

  return (
    <div
      data-testid={`fractal-subtree-${managerCode}`}
      className="mt-3 rounded-xl border border-red-500/25 bg-slate-900 p-3.5 text-white"
    >
      <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
        <div>
          <div className="text-[13px] font-extrabold text-white">
            {managerName} <span className="text-red-500">({managerCode})</span>
          </div>
          <div className="text-[11px] text-slate-400">{roleTitle}</div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-[11px] font-bold text-red-500">
          <Layers size={12} />
          <span>
            {MESH_TOPOLOGY_FRACTAL_CONSTANTS.ASSISTANT_MANAGERS_PER_MANAGER} AMs •{' '}
            {MESH_TOPOLOGY_FRACTAL_CONSTANTS.SUPERVISORS_PER_MANAGER} Supervisors
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2">
        {assistantManagers.map(am => {
          const isOpen = expandedAmId === am.id;
          return (
            <div
              key={am.id}
              className={`rounded-lg border bg-slate-800 px-2.5 py-2 ${
                isOpen ? 'border-red-500/50' : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedAmId(isOpen ? null : am.id)}
                data-testid={`am-toggle-${am.id}`}
                className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent p-0 text-left text-white"
              >
                <div className="flex items-center gap-1.5">
                  {isOpen ? (
                    <ChevronDown size={13} color="#EF4444" />
                  ) : (
                    <ChevronRight size={13} color="#94A3B8" />
                  )}
                  <div>
                    <div className="text-xs font-bold">{am.name}</div>
                    <div className="font-mono text-[10px] text-slate-400">{am.id}</div>
                  </div>
                </div>
                <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-500">
                  9 Sups
                </span>
              </button>

              {isOpen && (
                <>
                  <AssistantManagerResponsibilitiesCard amgrCode={am.id} />
                  <div className="mt-2 flex flex-col gap-1 border-t border-white/10 pt-1.5">
                    {am.supervisors.map(sup => {
                      const isSupSelected = selectedSupId === sup.id;
                      return (
                        <div key={sup.id} className="flex flex-col gap-1">
                          <button
                            type="button"
                            data-testid={`sup-select-${sup.id}`}
                            onClick={() => {
                              setSelectedSupId(isSupSelected ? null : sup.id);
                              onSelectSupervisor?.(sup.id, sup.name);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded border px-1.5 py-1 text-left text-[11px] ${
                              isSupSelected
                                ? 'border-red-500/60 bg-red-500/15 text-white'
                                : 'border-transparent bg-slate-900/60 text-slate-200 hover:bg-slate-900'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <Users size={10} color="#EF4444" />
                              <span>{sup.name}</span>
                            </span>
                            <span className="font-mono text-[9px] text-slate-400">{sup.id}</span>
                          </button>
                          {isSupSelected && (
                            <div data-testid={`sup-responsibilities-${sup.id}`} className="pl-1">
                              <SupervisorResponsibilitiesCard supCode={sup.id} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ManagerFractalSubtreePanel;
