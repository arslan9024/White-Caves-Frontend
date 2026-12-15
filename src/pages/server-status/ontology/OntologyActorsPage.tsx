/**
 * @file src/pages/server-status/ontology/OntologyActorsPage.tsx
 * @description Filterable directory of Human Staff, Hunters, Zoe, Linda & Mesh nodes
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useMemo, useState } from 'react';
import { Search, Shield } from 'lucide-react';

interface ActorItem {
  readonly id: string;
  readonly name: string;
  readonly actorType: string;
  readonly branch: 'THE_HUB' | 'AICC_SANCTUM';
  readonly departmentId: string;
  readonly jobRoleId: string;
  readonly clearance: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL';
}

const SEED_ACTORS: readonly ActorItem[] = [
  {
    id: 'ACT_MD_01',
    name: 'Arslan Malik (MD)',
    actorType: 'HUMAN_STAFF',
    branch: 'THE_HUB',
    departmentId: 'DEPT_12',
    jobRoleId: 'JOB_MD_01',
    clearance: 'CONFIDENTIAL',
  },
  {
    id: 'ACT_AEGIS_STERLING',
    name: 'Aegis-Sterling',
    actorType: 'AI_EXECUTIVE',
    branch: 'AICC_SANCTUM',
    departmentId: 'DEPT_05',
    jobRoleId: 'JOB_SOVEREIGN_ARCH',
    clearance: 'CONFIDENTIAL',
  },
  {
    id: 'ACT_ZOE_COO',
    name: 'Zoe (AI COO)',
    actorType: 'AI_EXECUTIVE',
    branch: 'AICC_SANCTUM',
    departmentId: 'DEPT_12',
    jobRoleId: 'JOB_COO_AI',
    clearance: 'CONFIDENTIAL',
  },
  {
    id: 'ACT_LINDA_WA',
    name: 'Linda (WhatsApp A2A)',
    actorType: 'AI_BUSINESS_ASSISTANT',
    branch: 'AICC_SANCTUM',
    departmentId: 'DEPT_06',
    jobRoleId: 'JOB_WA_CONCIERGE',
    clearance: 'INTERNAL',
  },
  {
    id: 'ACT_DINA_COLSON',
    name: 'Dina Colson (The Valley)',
    actorType: 'EXTERNAL_HUNTER',
    branch: 'THE_HUB',
    departmentId: 'DEPT_07',
    jobRoleId: 'JOB_HUNTER_VALLEY',
    clearance: 'PUBLIC',
  },
  {
    id: 'ACT_YAMINA_BELKASEM',
    name: 'Yamina Belkasem (DAMAC Hills 2)',
    actorType: 'EXTERNAL_HUNTER',
    branch: 'THE_HUB',
    departmentId: 'DEPT_07',
    jobRoleId: 'JOB_HUNTER_DH2',
    clearance: 'PUBLIC',
  },
  {
    id: 'ACT_MESH_T1_108',
    name: 'Track 1 Engineering Mesh (108 Nodes)',
    actorType: 'AI_ENGINEERING_NODE',
    branch: 'AICC_SANCTUM',
    departmentId: 'DEPT_05',
    jobRoleId: 'JOB_MESH_ENG',
    clearance: 'INTERNAL',
  },
  {
    id: 'ACT_MESH_T2_120',
    name: 'Track 2 Zoe Business Assistants (120 Nodes)',
    actorType: 'AI_BUSINESS_ASSISTANT',
    branch: 'AICC_SANCTUM',
    departmentId: 'DEPT_06',
    jobRoleId: 'JOB_MESH_BIZ',
    clearance: 'INTERNAL',
  },
];

export const OntologyActorsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState<'ALL' | 'THE_HUB' | 'AICC_SANCTUM'>('ALL');

  const filtered = useMemo(
    () =>
      SEED_ACTORS.filter(a => {
        if (branch !== 'ALL' && a.branch !== branch) return false;
        if (
          query &&
          !a.name.toLowerCase().includes(query.toLowerCase()) &&
          !a.jobRoleId.toLowerCase().includes(query.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [branch, query]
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
            placeholder="Search actor name or jobRoleId..."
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
                  ? 'bg-slate-900 text-white dark:bg-red-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {b === 'ALL' ? 'All' : b}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(actor => (
          <div
            key={actor.id}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">{actor.name}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <Shield className="w-3 h-3 text-red-500" />
                {actor.clearance}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {actor.actorType} &bull; {actor.branch} &bull; {actor.departmentId}
            </div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
              JobRole: {actor.jobRoleId}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
