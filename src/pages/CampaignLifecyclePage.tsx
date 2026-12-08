import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Pause, RotateCcw, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';

export type CampaignPartState =
  'DRAFT' | 'QUEUED' | 'RUNNING' | 'PAUSED' | 'BLOCKED' | 'FAILED' | 'COMPLETED';

interface CampaignPartItem {
  partNumber: number;
  title: string;
  state: CampaignPartState;
  reason?: string;
}

const INITIAL_12_PARTS: CampaignPartItem[] = [
  { partNumber: 1, title: 'Ingestion & Parsing (Sheets)', state: 'COMPLETED' },
  { partNumber: 2, title: 'Deduplication & +971 Hygiene', state: 'COMPLETED' },
  { partNumber: 3, title: 'Compliance & Privacy Masking', state: 'COMPLETED' },
  { partNumber: 4, title: 'Segmentation & Cluster Tagging', state: 'COMPLETED' },
  { partNumber: 5, title: 'Ice-Breaker Outreach', state: 'PAUSED' },
  { partNumber: 6, title: 'Automated Follow-Up Drip', state: 'DRAFT' },
  { partNumber: 7, title: 'Imran Master Sync', state: 'COMPLETED' },
  { partNumber: 8, title: 'Outbound Greeting Dispatch', state: 'RUNNING' },
  { partNumber: 9, title: 'Availability Check (Rent/Sale)', state: 'QUEUED' },
  { partNumber: 10, title: 'Asking Price / Budget Check', state: 'DRAFT' },
  { partNumber: 11, title: 'Cold Lead Recycling', state: 'DRAFT' },
  { partNumber: 12, title: 'Attribution & ROI Audit', state: 'DRAFT' },
];

const STATE_BADGE_CLASSES: Record<CampaignPartState, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  QUEUED: 'bg-sky-100 text-sky-700',
  RUNNING: 'bg-emerald-100 text-emerald-700',
  PAUSED: 'bg-amber-100 text-amber-700',
  BLOCKED: 'bg-orange-100 text-orange-700',
  FAILED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-indigo-100 text-indigo-700',
};

export const CampaignLifecyclePage: React.FC = () => {
  const { id = 'camp-damac-hills-2' } = useParams<{ id: string }>();
  const [parts, setParts] = useState<CampaignPartItem[]>(INITIAL_12_PARTS);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleTransition = async (
    partNumber: number,
    action: string,
    currentState: CampaignPartState
  ) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/campaigns/${id}/parts/${partNumber}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, currentState }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || 'Transition failed');
        return;
      }
      const nextState: CampaignPartState = json.data.context.state;
      setParts(prev =>
        prev.map(p =>
          p.partNumber === partNumber ? { ...p, state: nextState, reason: undefined } : p
        )
      );
    } catch {
      setErrorMsg('Network error while updating campaign part state');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campaign Lifecycle Pipeline</h1>
          <p className="text-sm text-slate-500">Campaign ID: {id} · 12-Part Execution Engine</p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {parts.map(part => (
          <div
            key={part.partNumber}
            className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">PART {part.partNumber}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATE_BADGE_CLASSES[part.state]}`}
              >
                {part.state}
              </span>
            </div>
            <h2 className="text-sm font-semibold text-slate-900">{part.title}</h2>
            {part.reason && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> {part.reason}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {(part.state === 'DRAFT' || part.state === 'QUEUED') && (
                <button
                  type="button"
                  onClick={() => handleTransition(part.partNumber, 'START', part.state)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <Play className="w-3 h-3" /> Start
                </button>
              )}
              {part.state === 'RUNNING' && (
                <button
                  type="button"
                  onClick={() => handleTransition(part.partNumber, 'PAUSE', part.state)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-amber-500 text-white hover:bg-amber-600"
                >
                  <Pause className="w-3 h-3" /> Pause
                </button>
              )}
              {part.state === 'PAUSED' && (
                <button
                  type="button"
                  onClick={() => handleTransition(part.partNumber, 'RESUME', part.state)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <Play className="w-3 h-3" /> Resume
                </button>
              )}
              {part.state === 'FAILED' && (
                <button
                  type="button"
                  onClick={() => handleTransition(part.partNumber, 'RETRY', part.state)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700"
                >
                  <RotateCcw className="w-3 h-3" /> Retry
                </button>
              )}
              {part.state === 'BLOCKED' && (
                <button
                  type="button"
                  onClick={() => handleTransition(part.partNumber, 'UNBLOCK', part.state)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-orange-600 text-white hover:bg-orange-700"
                >
                  <Clock className="w-3 h-3" /> Unblock
                </button>
              )}
              {part.state === 'COMPLETED' && (
                <span className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Done
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CampaignLifecyclePage;
