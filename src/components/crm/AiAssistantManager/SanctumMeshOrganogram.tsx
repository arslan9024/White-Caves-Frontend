import React, { useEffect, useState } from 'react';
import { Activity, ChevronRight, Power, ShieldCheck, Sparkles, X } from 'lucide-react';

export interface SanctumNodeItem {
  id: string;
  nodeCode: string;
  name: string;
  tier: 'ZOE' | 'DIRECTOR' | 'MANAGER' | 'AMGR' | 'SUPERVISOR';
  department: string;
  status: 'ACTIVE' | 'DORMANT' | 'PAUSED';
  boundTool?: string | null;
  _count?: { children: number; tasks: number };
}

interface TraceHop {
  nodeCode: string;
  tier: string;
  status: string;
  timestamp: string;
  boundTool?: string | null;
}

interface TaskTicket {
  ticketCode: string;
  intent: string;
  tokenSpend: number;
  guardrailStatus: string;
  trace: TraceHop[];
}

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export const SanctumMeshOrganogram: React.FC = () => {
  const [nodes, setNodes] = useState<SanctumNodeItem[]>([]);
  const [summary, setSummary] = useState({ activeCount: 0, dormantCount: 0, totalMesh: 13081 });
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id?: string; label: string }>>([
    { label: 'ZOE-001 (Apex)' },
  ]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTicket, setActiveTicket] = useState<TaskTicket | null>(null);
  const [loading, setLoading] = useState(false);

  const loadNodes = async (parentId?: string) => {
    setLoading(true);
    try {
      const qs = parentId
        ? `?parentId=${encodeURIComponent(parentId)}&limit=100`
        : '?tier=DIRECTOR&limit=12';
      const res = await fetch(`${API_BASE}/api/sanctum/tree${qs}`);
      if (res.ok) {
        const data = await res.json();
        setNodes(data.nodes ?? []);
        if (data.summary) setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNodes();
  }, []);

  const handleDrillDown = (node: SanctumNodeItem) => {
    if (node.tier === 'SUPERVISOR') return;
    setBreadcrumbs(prev => [...prev, { id: node.id, label: node.nodeCode }]);
    void loadNodes(node.id);
  };

  const handleBreadcrumb = (index: number) => {
    const target = breadcrumbs[index];
    setBreadcrumbs(breadcrumbs.slice(0, index + 1));
    void loadNodes(target.id);
  };

  const handleToggleStatus = async (node: SanctumNodeItem) => {
    const nextStatus = node.status === 'ACTIVE' ? 'DORMANT' : 'ACTIVE';
    const res = await fetch(`${API_BASE}/api/sanctum/nodes/${node.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus, includeSubtree: true }),
    });
    if (res.ok) {
      setNodes(prev => prev.map(n => (n.id === node.id ? { ...n, status: nextStatus } : n)));
    }
  };

  const handleTestDispatch = async () => {
    setDrawerOpen(true);
    const res = await fetch(`${API_BASE}/api/sanctum/dispatch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceChannel: 'AIAMS_COMMAND',
        intent: 'DAMAC Hills 2 Leasing Viewing Request',
        payload: { community: 'DAMAC Hills 2', clientName: 'VIP Prospect' },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveTicket(data.ticket);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-red-500" />
            AICC-Sanctum 5-Tier Sovereign Mesh ({summary.totalMesh.toLocaleString()} Nodes)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active: {summary.activeCount.toLocaleString()} | Dormant:{' '}
            {summary.dormantCount.toLocaleString()}
          </p>
        </div>
        <button
          type="button"
          onClick={handleTestDispatch}
          className="inline-flex items-center gap-2 rounded-lg bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 text-sm font-medium"
        >
          <Activity className="w-4 h-4" />
          Live Task Trace
        </button>
      </div>

      <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={`${crumb.label}-${idx}`}>
            {idx > 0 && <ChevronRight className="w-3 h-3" />}
            <button
              type="button"
              onClick={() => handleBreadcrumb(idx)}
              className="hover:underline font-medium"
            >
              {crumb.label}
            </button>
          </React.Fragment>
        ))}
      </nav>

      {loading ? (
        <div className="text-sm text-slate-500 py-6">Loading mesh tier...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {nodes.map(node => (
            <div
              key={node.id}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleDrillDown(node)}
                  className="text-left group"
                >
                  <div className="text-xs font-mono text-slate-400">{node.nodeCode}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-red-500">
                    {node.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {node.tier} · {node.department}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(node)}
                  title="Toggle Active / Dormant"
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${
                    node.status === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <Power className="w-3 h-3" />
                  {node.status}
                </button>
              </div>
              {node.boundTool && (
                <div className="text-xs font-mono text-slate-500 truncate">
                  Tool: {node.boundTool}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {drawerOpen && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl p-5 z-50 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
            <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              Live Task Trace Drawer
            </h3>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-1 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {activeTicket ? (
            <div className="space-y-3 text-sm">
              <div className="font-mono text-xs text-slate-500">{activeTicket.ticketCode}</div>
              <div className="flex items-center justify-between">
                <span>
                  Guardrail: <strong>{activeTicket.guardrailStatus}</strong>
                </span>
                <span>
                  Tokens: <strong>{activeTicket.tokenSpend}</strong>
                </span>
              </div>
              <div className="space-y-2 pt-2">
                {activeTicket.trace.map((hop, i) => (
                  <div
                    key={`${hop.nodeCode}-${i}`}
                    className="rounded border border-slate-200 dark:border-slate-700 p-2"
                  >
                    <div className="font-mono text-xs font-semibold">
                      {hop.nodeCode} ({hop.tier})
                    </div>
                    <div className="text-xs text-slate-500">{hop.status}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500">Dispatching task to Zoe...</div>
          )}
        </div>
      )}
    </section>
  );
};
