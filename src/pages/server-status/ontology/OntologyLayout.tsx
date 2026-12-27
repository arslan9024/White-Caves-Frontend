/**
 * @file src/pages/server-status/ontology/OntologyLayout.tsx
 * @description Shared 3-tab header (Objects, Actors, Actions) + live counts badge + Outlet
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Boxes, Users, Zap, GitBranch } from 'lucide-react';
import { fetchOntologySummary, type OntologySummary } from '../../../utils/ontologyApi.fp';

export const OntologyLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [summary, setSummary] = useState<OntologySummary | null>(null);

  useEffect(() => {
    let active = true;
    fetchOntologySummary()
      .then(data => {
        if (active) setSummary(data);
      })
      .catch(() => {
        // Keep null summary on network error
      });
    return () => {
      active = false;
    };
  }, []);

  const tabs = [
    {
      to: '/server-status/ontology/objects',
      label: 'Objects',
      count: summary?.objectCount ?? 0,
      icon: Boxes,
    },
    {
      to: '/server-status/ontology/actors',
      label: 'Actors',
      count: summary?.actorCount ?? 0,
      icon: Users,
    },
    {
      to: '/server-status/ontology/actions',
      label: 'Actions',
      count: summary?.actionCount ?? 0,
      icon: Zap,
    },
    {
      to: '/server-status/ontology/erd',
      label: 'ERD',
      count: 4,
      icon: GitBranch,
    },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">SRE Ontology Hub</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unified Objects, Actors &amp; Actions Registry
          </p>
        </div>
        <nav className="flex items-center gap-2" aria-label="Ontology Tabs">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-black/15">
                  {tab.count}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main className="flex-1 overflow-auto p-6">{children ?? <Outlet />}</main>
    </div>
  );
};
