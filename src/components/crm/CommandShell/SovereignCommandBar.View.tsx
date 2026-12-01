import React, { useState } from 'react';
import { Activity, MessageSquare, Search, ShieldCheck } from 'lucide-react';

export type WorkspacePreset = 'MD Executive Mode' | 'Campaign War-Room Mode' | 'Field Agent Mode';

interface SovereignCommandBarProps {
  serverHealthy?: boolean;
  whatsappConnected?: boolean;
  activeCampaigns?: number;
  onPresetChange?: (preset: WorkspacePreset) => void;
}

const PRESETS: WorkspacePreset[] = [
  'MD Executive Mode',
  'Campaign War-Room Mode',
  'Field Agent Mode',
];

export const SovereignCommandBar: React.FC<SovereignCommandBarProps> = ({
  serverHealthy = true,
  whatsappConnected = true,
  activeCampaigns = 1,
  onPresetChange,
}) => {
  const [preset, setPreset] = useState<WorkspacePreset>('MD Executive Mode');

  const handlePreset = (next: WorkspacePreset) => {
    setPreset(next);
    onPresetChange?.(next);
  };

  return (
    <header
      data-testid="sovereign-command-bar"
      className="h-14 w-full bg-[#0F172A] text-white border-b border-slate-800 px-4 flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3">
        <span className="font-bold text-sm tracking-wide text-white">
          WHITE CAVES <span className="text-[#E31E24]">AEGIS</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            serverHealthy ? 'bg-emerald-950 text-emerald-300' : 'bg-red-950 text-red-300'
          }`}
        >
          <Activity className="h-3 w-3" />
          <span>:5000 {serverHealthy ? 'ONLINE' : 'OFFLINE'}</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#1E293B] px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
          <MessageSquare className="h-3 w-3 text-[#E31E24]" />
          <span>WA {whatsappConnected ? 'READY' : 'PAUSED'}</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#1E293B] px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
          <ShieldCheck className="h-3 w-3 text-[#E31E24]" />
          <span>{activeCampaigns} Active</span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1 bg-[#1E293B] rounded-lg p-1">
          {PRESETS.map(item => (
            <button
              key={item}
              type="button"
              onClick={() => handlePreset(item)}
              className={`px-2 py-1 rounded text-[11px] font-medium ${
                preset === item ? 'bg-[#E31E24] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg bg-[#1E293B] px-3 py-1.5 text-xs text-slate-300 border border-slate-700 hover:border-[#E31E24]"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Omnibar (Ctrl+K)</span>
        </button>
      </div>
    </header>
  );
};
