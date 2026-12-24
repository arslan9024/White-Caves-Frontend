/**
 * @file src/pages/server-status/ontology/OntologyOverviewPage.tsx
 * @description Overview & definitions for the SRE Ontology Hub (Objects, Actors, Actions)
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, Users, Zap, ArrowRight } from 'lucide-react';
import { fetchOntologySummary, type OntologySummary } from '../../../utils/ontologyApi.fp';

export const OntologyOverviewPage: React.FC = () => {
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

  const concepts = [
    {
      id: 'objects',
      title: 'Objects',
      to: '/dashboard/server-status/ontology/objects',
      count: summary?.objectCount ?? 0,
      icon: Boxes,
      definition:
        'Canonical domain entities, Prisma models, and shared DAG nodes across the White Caves ecosystem (Properties, Leads, Deals, Ejari Contracts, Tasks, and Telemetry).',
    },
    {
      id: 'actors',
      title: 'Actors',
      to: '/dashboard/server-status/ontology/actors',
      count: summary?.actorCount ?? 0,
      icon: Users,
      definition:
        'Human roles, AI supervisors, and system agents operating within the 1-12-108 Sovereign Mesh Topology (MD, Directors, Managers, Assistant Managers, Supervisors, and Agents).',
    },
    {
      id: 'actions',
      title: 'Actions',
      to: '/dashboard/server-status/ontology/actions',
      count: summary?.actionCount ?? 0,
      icon: Zap,
      definition:
        'Executable commands, state transitions, statutory gates (DLD/Ejari), and queued operations that actors perform on domain objects.',
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Ontology Concepts &amp; Definitions
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Select a concept below or from the sidebar to inspect its live registry and hierarchy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {concepts.map(concept => {
          const Icon = concept.icon;
          return (
            <Link
              key={concept.id}
              to={concept.to}
              className="group flex flex-col justify-between p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500/60 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Icon className="w-4 h-4 text-red-500" />
                    {concept.title}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {concept.count}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {concept.definition}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-red-500 group-hover:gap-2 transition-all">
                <span>Explore {concept.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
