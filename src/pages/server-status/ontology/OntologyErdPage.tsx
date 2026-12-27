/**
 * @file src/pages/server-status/ontology/OntologyErdPage.tsx
 * @description Dynamic Entity-Relationship Diagram (ERD) viewer backed by live Ontology API
 * @compliance AEG-042 (< 350 lines), AEG-052 (Entity vs Collection Cardinality), TURING-SSOT-021
 */
import React, { useEffect, useMemo, useState } from 'react';
import { GitBranch, ArrowRight, Database } from 'lucide-react';
import {
  fetchOntologyActions,
  fetchOntologyActors,
  fetchOntologyObjects,
  type OntologyActionNode,
  type OntologyActorNode,
  type OntologyObjectNode,
} from '../../../utils/ontologyApi.fp';

type ErdFilterMode = 'OBJECT' | 'ACTOR' | 'ACTION';

export const OntologyErdPage: React.FC = () => {
  const [objects, setObjects] = useState<OntologyObjectNode[]>([]);
  const [actors, setActors] = useState<OntologyActorNode[]>([]);
  const [actions, setActions] = useState<OntologyActionNode[]>([]);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState<ErdFilterMode>('OBJECT');
  const [selectedId, setSelectedId] = useState<string>('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchOntologyObjects(), fetchOntologyActors(), fetchOntologyActions()])
      .then(([objs, acts, actns]) => {
        if (!active) return;
        setObjects(objs);
        setActors(acts);
        setActions(actns);
        if (objs.length > 0) setSelectedId(objs[0].id);
      })
      .catch(() => {
        // Keep empty arrays on network error
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const options = useMemo(() => {
    if (mode === 'OBJECT') return objects.map(o => ({ id: o.id, label: o.name }));
    if (mode === 'ACTOR') return actors.map(a => ({ id: a.id, label: a.name }));
    return actions.map(a => ({ id: a.id, label: a.name }));
  }, [mode, objects, actors, actions]);

  const handleModeChange = (nextMode: ErdFilterMode) => {
    setMode(nextMode);
    if (nextMode === 'OBJECT' && objects[0]) setSelectedId(objects[0].id);
    else if (nextMode === 'ACTOR' && actors[0]) setSelectedId(actors[0].id);
    else if (nextMode === 'ACTION' && actions[0]) setSelectedId(actions[0].id);
    else setSelectedId('');
  };

  const activeObject = useMemo(() => {
    if (mode === 'OBJECT') return objects.find(o => o.id === selectedId) ?? objects[0] ?? null;
    if (mode === 'ACTOR') {
      const actor = actors.find(a => a.id === selectedId);
      const linkedAction = actions.find(
        act => actor && (act.initiatorActorRoles.includes(actor.jobRoleId) || act.initiatorActorRoles.includes(actor.userRoleId))
      );
      return objects.find(o => o.id === linkedAction?.targetObjectId) ?? objects[0] ?? null;
    }
    const action = actions.find(act => act.id === selectedId);
    return objects.find(o => o.id === action?.targetObjectId) ?? objects[0] ?? null;
  }, [mode, selectedId, objects, actors, actions]);

  const relatedActions = useMemo(() => {
    if (!activeObject) return [];
    return actions.filter(a => a.targetObjectId === activeObject.id);
  }, [activeObject, actions]);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <GitBranch className="w-5 h-5 text-red-500" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Dynamic Entity-Relationship Diagram (ERD)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live from Ontology ({objects.length} Objects · {actors.length} Actors · {actions.length} Actions)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="ERD Filter Mode"
            value={mode}
            onChange={e => handleModeChange(e.target.value as ErdFilterMode)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
          >
            <option value="OBJECT">By Object ({objects.length})</option>
            <option value="ACTOR">By Actor ({actors.length})</option>
            <option value="ACTION">By Action ({actions.length})</option>
          </select>

          <select
            aria-label="Select Ontology Item for ERD"
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            disabled={loading || options.length === 0}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white max-w-xs"
          >
            {options.map(opt => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeObject ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Database className="w-4 h-4 text-red-500" />
              <span>Entity: {activeObject.name}</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold">Stereotype:</span> {activeObject.stereotype} ·{' '}
              <span className="font-semibold">Level:</span> {activeObject.level} ·{' '}
              <span className="font-semibold">Children:</span> {activeObject.childIds.length}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Linked Actions &amp; Actors ({relatedActions.length})
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {relatedActions.map(act => {
                const actorLabel = act.initiatorActorRoles.join(', ') || 'System';
                return (
                  <div
                    key={act.id}
                    className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {actorLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 font-mono text-[11px]">
                      {act.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {activeObject.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {loading ? 'Loading live ontology...' : 'No ontology objects available.'}
        </div>
      )}
    </div>
  );
};
