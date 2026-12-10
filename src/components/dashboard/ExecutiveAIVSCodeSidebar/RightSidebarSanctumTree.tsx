// FILE: src/components/dashboard/ExecutiveAIVSCodeSidebar/RightSidebarSanctumTree.tsx
/**
 * Nested AICC-Sanctum Hierarchy Tree for Right Sidebar Drawer (AEGIS V6.0)
 * Department -> Director AI -> Manager -> Assistant Manager -> Supervisor -> Tasks & Operations
 */

import React, { FC, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  FolderTree,
  Layers,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

import { SANCTUM_HIERARCHY } from './RightSidebarSanctumTree.data';

export interface RightSidebarSanctumTreeProps {
  onSelectRoute?: (route: string, label: string) => void;
}

export const RightSidebarSanctumTree: FC<RightSidebarSanctumTreeProps> = ({ onSelectRoute }) => {
  const [openNodes, setOpenNodes] = useState<Record<string, boolean>>({
    'dept-cx': true,
    'dir-04': true,
    'mgr-04-1': true,
    'amgr-04-1-01': true,
    'sup-linda': true,
  });

  const toggle = (id: string) => setOpenNodes(prev => ({ ...prev, [id]: !prev[id] }));

  const go = (route: string, label: string) => {
    if (onSelectRoute) {
      onSelectRoute(route, label);
      return;
    }
    window.history.pushState({}, '', route);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div
      className="space-y-1.5 p-2 text-xs text-slate-200"
      data-testid="right-sidebar-sanctum-tree"
    >
      {SANCTUM_HIERARCHY.map(dept => (
        <div key={dept.id} className="rounded border border-slate-800/80 bg-slate-900/40 p-1.5">
          <button
            type="button"
            onClick={() => toggle(dept.id)}
            className="flex w-full items-center gap-1.5 text-start font-bold text-white hover:text-[#EF4444]"
          >
            {openNodes[dept.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            <Layers size={12} className="text-[#EF4444]" />
            <span className="truncate">{dept.name}</span>
          </button>

          {openNodes[dept.id] && (
            <div className="ms-3 mt-1 space-y-1 border-s border-slate-800 ps-2">
              {dept.directors.map(dir => (
                <div key={dir.id}>
                  <button
                    type="button"
                    onClick={() => toggle(dir.id)}
                    className="flex w-full items-center gap-1.5 text-start font-semibold text-slate-300 hover:text-white"
                  >
                    {openNodes[dir.id] ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                    <ShieldCheck size={11} className="text-amber-400" />
                    <span className="truncate">
                      {dir.code} · {dir.name}
                    </span>
                  </button>

                  {openNodes[dir.id] && (
                    <div className="ms-3 mt-1 space-y-1 border-s border-slate-800 ps-2">
                      {dir.tasks?.map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => go(t.route, t.label)}
                          className="block w-full truncate rounded px-1.5 py-0.5 text-start text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          • {t.label}
                        </button>
                      ))}

                      {dir.managers.map(mgr => (
                        <div key={mgr.id}>
                          <button
                            type="button"
                            onClick={() => toggle(mgr.id)}
                            className="flex w-full items-center gap-1 text-start text-[11px] font-semibold text-slate-300 hover:text-white"
                          >
                            {openNodes[mgr.id] ? (
                              <ChevronDown size={11} />
                            ) : (
                              <ChevronRight size={11} />
                            )}
                            <span className="truncate">
                              {mgr.code} · {mgr.name}
                            </span>
                          </button>

                          {openNodes[mgr.id] && (
                            <div className="ms-3 mt-1 space-y-1 border-s border-slate-800 ps-2">
                              {mgr.tasks?.map(t => (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => go(t.route, t.label)}
                                  className="block w-full truncate rounded px-1.5 py-0.5 text-start text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white"
                                >
                                  • {t.label}
                                </button>
                              ))}

                              {mgr.assistantManagers.map(amgr => (
                                <div key={amgr.id}>
                                  <button
                                    type="button"
                                    onClick={() => toggle(amgr.id)}
                                    className="flex w-full items-center gap-1 text-start text-[11px] text-slate-300 hover:text-white"
                                  >
                                    {openNodes[amgr.id] ? (
                                      <ChevronDown size={10} />
                                    ) : (
                                      <ChevronRight size={10} />
                                    )}
                                    <FolderTree size={10} className="text-sky-400" />
                                    <span className="truncate">
                                      {amgr.code} · {amgr.name}
                                    </span>
                                  </button>

                                  {openNodes[amgr.id] && (
                                    <div className="ms-3 mt-1 space-y-1 border-s border-slate-800 ps-2">
                                      {amgr.supervisors.map(sup => (
                                        <div key={sup.id}>
                                          <button
                                            type="button"
                                            onClick={() => toggle(sup.id)}
                                            className="flex w-full items-center gap-1 text-start text-[11px] font-semibold text-emerald-300 hover:text-white"
                                          >
                                            {openNodes[sup.id] ? (
                                              <ChevronDown size={10} />
                                            ) : (
                                              <ChevronRight size={10} />
                                            )}
                                            <UserCheck size={10} />
                                            <span className="truncate">{sup.name}</span>
                                          </button>

                                          {openNodes[sup.id] && (
                                            <div className="ms-3 mt-0.5 space-y-0.5 border-s border-slate-800 ps-2">
                                              {sup.tasks.map(task => (
                                                <button
                                                  key={task.id}
                                                  type="button"
                                                  onClick={() => go(task.route, task.label)}
                                                  className="block w-full truncate rounded px-1.5 py-0.5 text-start text-[11px] text-slate-400 hover:bg-[#E31E24]/20 hover:text-white"
                                                >
                                                  → {task.label}
                                                </button>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default RightSidebarSanctumTree;
