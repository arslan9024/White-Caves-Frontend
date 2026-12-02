import React, { useEffect, useState } from 'react';
import { Activity, Flame, Cpu } from 'lucide-react';

interface NidTelemetryData {
  homeostasis: {
    mode: 'GREEN_ABUNDANT' | 'AMBER_CONSERVE' | 'RED_PROTECTIVE';
    dubaiHour: number;
    throttleFactor: number;
  };
  topHebbianAgents: Array<{
    agentId: string;
    role: string;
    weight: number;
  }>;
  hotTrails: Array<{
    trailId: string;
    maskedRef: string;
    heat: number;
    tier: 'SURGE' | 'STEADY' | 'DORMANT';
  }>;
  meshSize: number;
}

const FALLBACK_TELEMETRY: NidTelemetryData = {
  homeostasis: { mode: 'GREEN_ABUNDANT', dubaiHour: 12, throttleFactor: 1.0 },
  topHebbianAgents: [
    { agentId: 'zoe', role: 'coo_orchestrator', weight: 0.94 },
    { agentId: 'nina', role: 'landlord_acquisition', weight: 0.89 },
    { agentId: 'linda', role: 'whatsapp_triage', weight: 0.86 },
  ],
  hotTrails: [],
  meshSize: 235,
};

export const NidBioTelemetryStrip: React.FC = () => {
  const [data, setData] = useState<NidTelemetryData>(FALLBACK_TELEMETRY);

  useEffect(() => {
    let active = true;
    fetch('/api/nid/telemetry')
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (active && json?.success && json?.data) {
          setData(json.data);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const modeColor =
    data.homeostasis.mode === 'GREEN_ABUNDANT'
      ? '#10B981'
      : data.homeostasis.mode === 'AMBER_CONSERVE'
        ? '#F59E0B'
        : '#E31E24';

  return (
    <div
      data-testid="nid-bio-telemetry-strip"
      className="mb-4 rounded-xl border border-slate-200 bg-[#0F172A] p-4 text-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${modeColor}22`, color: modeColor }}
          >
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              NID Homeostasis ({data.meshSize}-Agent Mesh)
            </div>
            <div className="text-sm font-bold" style={{ color: modeColor }}>
              {data.homeostasis.mode} · {Math.round(data.homeostasis.throttleFactor * 100)}% Cap
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Cpu className="h-4 w-4 text-[#E31E24]" />
          <span className="text-xs font-semibold text-slate-300">Top Hebbian:</span>
          {data.topHebbianAgents.slice(0, 3).map(agent => (
            <span
              key={agent.agentId}
              className="rounded-md bg-slate-800 px-2 py-1 text-xs font-medium text-white"
            >
              {agent.agentId} ({agent.weight.toFixed(2)})
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#E31E24]" />
          <span className="text-xs font-semibold text-slate-300">
            Hot Trails: {data.hotTrails.length}
          </span>
        </div>
      </div>
    </div>
  );
};
