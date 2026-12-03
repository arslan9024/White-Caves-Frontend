// src/pages/serverStatus/TuiServiceMatrix.tsx
import React from 'react';
import { Activity, Globe, Layout, Server, Shield } from 'lucide-react';
import type { ServiceMatrixItem, ServiceMatrixStatus } from './tuiConsole.types';

interface TuiServiceMatrixProps {
  items: ServiceMatrixItem[];
}

const STATUS_BADGE: Record<ServiceMatrixStatus, string> = {
  ONLINE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  DEGRADED: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  OFFLINE: 'bg-red-500/15 text-red-400 border-red-500/30',
  CHECKING: 'bg-slate-500/15 text-slate-300 border-slate-600',
};

const DOT_COLOR: Record<ServiceMatrixStatus, string> = {
  ONLINE: 'bg-emerald-400',
  DEGRADED: 'bg-amber-400',
  OFFLINE: 'bg-red-500',
  CHECKING: 'bg-slate-400 animate-pulse',
};

function renderServiceIcon(id: ServiceMatrixItem['id']) {
  switch (id) {
    case 'server':
      return <Server className="w-4 h-4 text-red-400" />;
    case 'frontend':
      return <Layout className="w-4 h-4 text-sky-400" />;
    case 'web':
      return <Globe className="w-4 h-4 text-emerald-400" />;
    case 'aegis-ui':
      return <Shield className="w-4 h-4 text-purple-400" />;
    case 'tunnel':
      return <Activity className="w-4 h-4 text-amber-400" />;
  }
}

export const TuiServiceMatrix: React.FC<TuiServiceMatrixProps> = ({ items }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {items.map(item => (
        <div
          key={item.id}
          className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 text-slate-100 shadow-sm hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              {renderServiceIcon(item.id)}
              <span className="text-xs font-semibold truncate">{item.label}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 shrink-0">{item.portLabel}</span>
          </div>

          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10px] font-mono font-semibold ${STATUS_BADGE[item.status]}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${DOT_COLOR[item.status]}`} />
              {item.status}
            </span>
            <span className="text-[11px] font-mono text-slate-300">
              {item.latencyMs !== null ? `${item.latencyMs}ms` : '—'}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span className="truncate">{item.detail}</span>
            <span className="shrink-0 ml-2 text-slate-500">{item.uptimeLabel}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
