// FILE: src/components/dashboard/ExecutiveVSCodeSidebar/SidebarSovereignAISection.tsx
/**
 * Sovereign AI & Sanctum Collapsible Section for the Left Sidebar (AEGIS V6.0)
 * Consolidates AICC-Sanctum, Linda AI (3-level nested-to-leaf), and Zoe AI Command.
 */

import React, { FC, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronRight,
  Cpu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { LINDA_NAV_GROUPS } from '../../linda/lindaNav.data';

export interface SidebarSovereignAISectionProps {
  onNavigate?: (route: string) => void;
  currentPath?: string;
}

const AICC_SANCTUM_CHILDREN = [
  { id: 'sovereign-mesh', label: 'Sovereign Mesh (1-12-108)', route: '/aicc-sanctum' },
  { id: 'aiams-hub', label: 'AIAMS Hub', route: '/dashboard/aiams' },
  { id: 'guardrails-governor', label: 'Guardrails & Token Governor', route: '/aicc-sanctum?tab=guardrails' },
  { id: 'aegis-watchdog', label: 'AEGIS Compliance & Watchdog', route: '/aicc-sanctum?tab=watchdog' },
];

export const SidebarSovereignAISection: FC<SidebarSovereignAISectionProps> = ({
  onNavigate,
  currentPath = '',
}) => {
  const [sectionOpen, setSectionOpen] = useState(true);
  const [sanctumOpen, setSanctumOpen] = useState(false);
  const [lindaOpen, setLindaOpen] = useState(currentPath.startsWith('/dashboard/linda'));
  const [openLindaGroups, setOpenLindaGroups] = useState<Record<string, boolean>>({
    conversations: true,
    pipeline: false,
    'brain-ops': false,
  });

  const navigateTo = (route: string) => {
    if (onNavigate) {
      onNavigate(route);
      return;
    }
    window.history.pushState({}, '', route);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const toggleLindaGroup = (groupId: string) => {
    setOpenLindaGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <div
      data-testid="sidebar-sovereign-ai-section"
      className="mt-2 border-t border-slate-800/80 pt-2"
    >
      <button
        type="button"
        onClick={() => setSectionOpen(prev => !prev)}
        className="flex w-full items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-white"
      >
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#E31E24]" />
          <span>Sovereign AI &amp; Sanctum</span>
        </span>
        {sectionOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>

      {sectionOpen && (
        <div className="mt-1 space-y-1 px-2">
          {/* 1. AICC-Sanctum */}
          <div>
            <button
              type="button"
              onClick={() => setSanctumOpen(prev => !prev)}
              data-testid="nav-aicc-sanctum"
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800/70"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#E31E24]" />
                <span>AICC-Sanctum</span>
              </span>
              {sanctumOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
            {sanctumOpen && (
              <div className="ms-3 mt-1 space-y-0.5 border-s border-slate-800 ps-2">
                {AICC_SANCTUM_CHILDREN.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.route)}
                    className="block w-full rounded px-2 py-1 text-start text-[11px] text-slate-400 hover:bg-slate-800/60 hover:text-white"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Linda AI (3-level nested-to-leaf) */}
          <div>
            <button
              type="button"
              onClick={() => {
                setLindaOpen(prev => !prev);
                navigateTo('/dashboard/linda');
              }}
              data-testid="nav-linda-ai"
              className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                currentPath.startsWith('/dashboard/linda')
                  ? 'bg-[#E31E24]/15 text-white'
                  : 'text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-[#E31E24]" />
                <span>Linda AI</span>
              </span>
              {lindaOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>

            {lindaOpen && (
              <div className="ms-3 mt-1 space-y-1 border-s border-slate-800 ps-2">
                {LINDA_NAV_GROUPS.map(group => {
                  const isGroupOpen = !!openLindaGroups[group.id];
                  return (
                    <div key={group.id}>
                      <button
                        type="button"
                        onClick={() => toggleLindaGroup(group.id)}
                        className="flex w-full items-center justify-between rounded px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800/60"
                      >
                        <span>{group.label}</span>
                        {isGroupOpen ? (
                          <ChevronDown className="h-3 w-3" />
                        ) : (
                          <ChevronRight className="h-3 w-3" />
                        )}
                      </button>
                      {isGroupOpen && (
                        <div className="ms-2 mt-0.5 space-y-0.5 border-s border-slate-800/80 ps-2">
                          {group.leaves.map(leaf => (
                            <button
                              key={leaf.id}
                              type="button"
                              onClick={() => navigateTo(leaf.route)}
                              data-testid={`nav-linda-leaf-${leaf.id}`}
                              className="block w-full rounded px-2 py-1 text-start text-[11px] text-slate-400 hover:bg-slate-800/60 hover:text-white"
                            >
                              {leaf.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Zoe AI Command */}
          <button
            type="button"
            onClick={() => navigateTo('/dashboard/zoe')}
            data-testid="nav-zoe-ai"
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800/70"
          >
            <Bot className="h-3.5 w-3.5 text-[#E31E24]" />
            <span>Zoe AI Command</span>
            <Cpu className="ms-auto h-3 w-3 text-slate-500" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SidebarSovereignAISection;
