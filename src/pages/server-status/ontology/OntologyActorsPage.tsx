/**
 * @file src/pages/server-status/ontology/OntologyActorsPage.tsx
 * @description Filterable directory of Human Staff, Hunters, Zoe, Linda & Mesh nodes
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Search, Shield } from 'lucide-react';
import { fetchOntologyActors, type OntologyActorNode } from '../../../utils/ontologyApi.fp';

export const OntologyActorsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState<'ALL' | 'THE_HUB' | 'AICC_SANCTUM'>('ALL');
  const [actors, setActors] = useState<OntologyActorNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchOntologyActors(branch)
      .then(data => {
        if (active) setActors(data);
      })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load actors');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [branch]);

  const filtered = useMemo(
    () =>
      actors.filter(a => {
        if (
          query &&
          !a.name.toLowerCase().includes(query.toLowerCase()) &&
          !a.jobRoleId.toLowerCase().includes(query.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [actors, query]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search actors or jobRoleId..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-2">
          {(['ALL', 'THE_HUB', 'AICC_SANCTUM'] as const).map(b => (
            <button
              key={b}
              type="button"
              onClick={() => setBranch(b)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                branch === b
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {b === 'ALL' ? 'All' : b === 'THE_HUB' ? 'The Hub' : 'AICC-Sanctum'}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="p-6 text-xs text-slate-500 dark:text-slate-400">Loading actors...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(actor => (
            <div
              key={actor.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{actor.name}</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Shield className="w-3 h-3 text-red-500" />
                  {actor.privacyClearanceTier}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                <div>Type: {actor.actorType}</div>
                <div>Dept: {actor.departmentId}</div>
                <div>Role: {actor.jobRoleId}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
