import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, RotateCcw, Save, RefreshCw } from 'lucide-react';

interface SnapshotMetaDto {
  tier: 'latest' | 'previous' | 'golden';
  sha256: string;
  byteSize: number;
  createdAt: string;
}

interface SessionVaultItem {
  id: string;
  displayName: string;
  sessionId: string;
  maskedSessionId: string;
  hasGolden: boolean;
  hasLatest: boolean;
  hasPrevious: boolean;
  golden: SnapshotMetaDto | null;
  latest: SnapshotMetaDto | null;
}

export const WhatsAppVaultControls: React.FC = () => {
  const [sessions, setSessions] = useState<SessionVaultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchVaultStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/whatsapp/sessions/vault-status');
      const json = await res.json();
      if (json?.success && Array.isArray(json.data?.sessions)) {
        setSessions(json.data.sessions);
      }
    } catch (err) {
      console.warn('[WhatsAppVaultControls] Failed to load vault status', err);
      setFeedback('Failed to load vault status');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchVaultStatus();
  }, [fetchVaultStatus]);

  const handleAction = async (
    sessionId: string,
    action: 'snapshot' | 'restore',
    tier: 'latest' | 'golden'
  ) => {
    setBusyId(`${sessionId}-${action}-${tier}`);
    setFeedback(null);
    try {
      const res = await fetch(`/api/whatsapp/sessions/${sessionId}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      });
      const json = await res.json();
      if (json?.success) {
        setFeedback(
          `${action === 'snapshot' ? 'Saved' : 'Restored'} ${tier} for ${json.data?.sessionId ?? sessionId}`
        );
        await fetchVaultStatus();
      } else {
        setFeedback(json?.error ?? `Failed to ${action}`);
      }
    } catch (err) {
      console.warn('[WhatsAppVaultControls] Network error during vault action', err);
      setFeedback(`Network error during ${action}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            3-Generation Session Recovery Vault
          </h3>
        </div>
        <button
          type="button"
          onClick={() => void fetchVaultStatus()}
          disabled={loading}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {feedback && (
        <div className="mb-3 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-emerald-300">
          {feedback}
        </div>
      )}

      <div className="space-y-2">
        {sessions.map(s => (
          <div
            key={s.sessionId}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
          >
            <div>
              <div className="font-medium text-slate-200">{s.displayName}</div>
              <div className="text-slate-400">
                {s.maskedSessionId} ·{' '}
                <span className={s.hasGolden ? 'text-emerald-400' : 'text-amber-400'}>
                  {s.hasGolden ? 'Golden Verified' : 'No Golden'}
                </span>
                {' · '}
                <span className={s.hasLatest ? 'text-sky-400' : 'text-slate-500'}>
                  {s.hasLatest && s.latest
                    ? `Latest ${Math.round(s.latest.byteSize / 1024)}KB`
                    : 'No Latest'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => void handleAction(s.sessionId, 'snapshot', 'golden')}
                className="inline-flex items-center gap-1 rounded border border-emerald-700/60 bg-emerald-950/50 px-2 py-1 text-emerald-300 hover:bg-emerald-900/50 disabled:opacity-50"
              >
                <Save className="h-3 w-3" />
                Lock Golden
              </button>
              <button
                type="button"
                disabled={busyId !== null || !s.hasLatest}
                onClick={() => void handleAction(s.sessionId, 'restore', 'latest')}
                className="inline-flex items-center gap-1 rounded border border-sky-700/60 bg-sky-950/50 px-2 py-1 text-sky-300 hover:bg-sky-900/50 disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
                Restore Latest
              </button>
              <button
                type="button"
                disabled={busyId !== null || !s.hasGolden}
                onClick={() => void handleAction(s.sessionId, 'restore', 'golden')}
                className="inline-flex items-center gap-1 rounded border border-amber-700/60 bg-amber-950/50 px-2 py-1 text-amber-300 hover:bg-amber-900/50 disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
                Restore Golden
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
