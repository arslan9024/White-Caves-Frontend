import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Layers,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { AEGIS_COMMAND_BACK_ROUTE } from './aegisCommand.constants';
import { filterAegisDirectors, resolveAegisDirector } from './aegisCommand.fp';
import { AegisFeatureBridgePanel } from './AegisFeatureBridgePanel';

export const AegisCommandView: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const memberParam = searchParams.get('member');
  const selectedDirector = useMemo(() => resolveAegisDirector(memberParam), [memberParam]);
  const directors = useMemo(() => filterAegisDirectors(query), [query]);

  const handleSelectDirector = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('member', id);
    setSearchParams(next, { replace: true });
  };

  const handleCloseDrawer = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('member');
    setSearchParams(next, { replace: true });
  };

  return (
    <div
      className="min-h-screen bg-[#0F172A] text-white p-6 space-y-6"
      data-testid="aegis-command-center"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(AEGIS_COMMAND_BACK_ROUTE)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
          >
            <ArrowLeft size={13} className="text-red-400" /> MD Cockpit
          </button>
          <span className="px-2.5 py-1 rounded bg-red-500/15 border border-red-500/40 text-[11px] font-black tracking-wider text-red-400">
            AEGIS-COMMAND
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-white">
              AEGIS Sovereign Engineering Command
            </h1>
            <p className="text-xs text-slate-400">
              12 CS Greats Directors · 108 Engineering Subagents · Strictly Isolated from Client
              Operations (AEG-058)
            </p>
          </div>
        </div>

        <div className="relative">
          <Search
            size={13}
            className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
          />
          <input
            type="text"
            aria-label="Filter AEGIS directors"
            placeholder="Filter directors..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg ps-8 pe-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#EF4444] w-56"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear director filter"
              onClick={() => setQuery('')}
              className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {directors.map(dir => {
          const isSelected = selectedDirector?.id === dir.id;
          return (
            <button
              key={dir.id}
              type="button"
              onClick={() => handleSelectDirector(dir.id)}
              data-testid={`aegis-director-card-${dir.id}`}
              className={`text-start p-4 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-red-500/10 border-[#EF4444] ring-1 ring-[#EF4444]'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-white">{dir.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {dir.id}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300 line-clamp-2">{dir.roleTitle}</p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Cpu size={11} className="text-red-400" /> {dir.departmentName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users size={11} /> {dir.subagentCount} subagents
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <AegisFeatureBridgePanel />

      {selectedDirector && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedDirector.name} engineering details`}
          data-testid="aegis-member-detail-drawer"
        >
          <div className="w-full max-w-md h-full bg-[#0F172A] border-s border-slate-800 shadow-2xl flex flex-col overflow-y-auto">
            <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-[10px] font-bold uppercase tracking-wider text-red-400">
                  <Shield size={11} /> AEGIS · Engineering Director
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-white">{selectedDirector.name}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{selectedDirector.roleTitle}</p>
                <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-slate-800">{selectedDirector.id}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800">
                    {selectedDirector.departmentName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800">
                    {selectedDirector.subagentCount} Subagents
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseDrawer}
                aria-label="Close AEGIS director drawer"
                data-testid="close-aegis-member-drawer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-5 flex-1">
              <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Activity size={13} /> Live Workings
                </div>
                <p className="mt-2 text-xs text-slate-200 leading-relaxed">
                  {selectedDirector.liveWorkings}
                </p>
              </section>

              <section
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                data-testid="aegis-member-ontology"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-400">
                  <Layers size={13} /> 1 Object · 1 Actor · 1 Action Ontology
                </div>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                      Object
                    </dt>
                    <dd className="text-slate-200 mt-0.5">{selectedDirector.ontology.object}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                      Actor
                    </dt>
                    <dd className="text-slate-200 mt-0.5">{selectedDirector.ontology.actor}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                      Action
                    </dt>
                    <dd className="text-slate-200 mt-0.5">{selectedDirector.ontology.action}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Cpu size={13} className="text-red-400" /> Active Engineering Tasks (
                  {selectedDirector.tasks.length})
                </div>
                <ul className="mt-3 space-y-2">
                  {selectedDirector.tasks.map(task => (
                    <li
                      key={task.id}
                      className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono text-red-400">
                          {task.id} · {task.gate}
                        </div>
                        <div className="text-xs text-slate-200 mt-0.5">{task.title}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold shrink-0">
                        <CheckCircle2 size={10} /> {task.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AegisCommandView;
