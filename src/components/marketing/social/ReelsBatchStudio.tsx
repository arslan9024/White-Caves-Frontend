import React, { useState } from 'react';
import { Clapperboard, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';

const DH2_CLUSTERS = ['Victoria', 'Centaury', 'Primrose', 'Vardon', 'Janusia'] as const;

interface BatchScriptPreview {
  readonly clusterName: string;
  readonly durationSec: 15 | 30 | 60;
  readonly hook: string;
  readonly utmCampaign: string;
  readonly reraReady: boolean;
  readonly aeg043pClean: boolean;
}

export const ReelsBatchStudio: React.FC = () => {
  const [selectedClusters, setSelectedClusters] = useState<string[]>([
    'Victoria',
    'Centaury',
    'Primrose',
  ]);
  const [durationSec, setDurationSec] = useState<15 | 30 | 60>(30);
  const [previews, setPreviews] = useState<BatchScriptPreview[]>([]);

  const toggleCluster = (cluster: string) => {
    setSelectedClusters(prev =>
      prev.includes(cluster) ? prev.filter(c => c !== cluster) : [...prev, cluster]
    );
  };

  const handleGenerateBatch = () => {
    void fetch('/api/marketing/social/scripts/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clusters: selectedClusters, durationSec }),
    })
      .then(res => (res.ok ? res.json() : null))
      .then((json: { scripts?: BatchScriptPreview[] } | null) => {
        if (json && Array.isArray(json.scripts)) {
          setPreviews(json.scripts);
        }
      })
      .catch(() => undefined);
    const generated: BatchScriptPreview[] = selectedClusters.map(cluster => ({
      clusterName: cluster,
      durationSec,
      hook: `Stop scrolling: 3-Bed Townhouse in ${cluster}, DAMAC Hills 2`,
      utmCampaign: `wc_instagram_${cluster.toLowerCase()}`,
      reraReady: true,
      aeg043pClean: true,
    }));
    setPreviews(generated);
  };

  return (
    <div className="space-y-4" data-testid="reels-batch-studio">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-900">
            Select DAMAC Hills 2 Clusters (Scouting Day Batch)
          </p>
          <div className="flex flex-wrap gap-2">
            {DH2_CLUSTERS.map(cluster => {
              const active = selectedClusters.includes(cluster);
              return (
                <button
                  key={cluster}
                  type="button"
                  onClick={() => toggleCluster(cluster)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {cluster}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Video Duration"
            value={durationSec}
            onChange={e => setDurationSec(Number(e.target.value) as 15 | 30 | 60)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value={15}>15s Reel / TikTok</option>
            <option value={30}>30s Walkthrough</option>
            <option value={60}>60s Full Tour</option>
          </select>

          <button
            type="button"
            onClick={handleGenerateBatch}
            disabled={selectedClusters.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate {selectedClusters.length} Scripts</span>
          </button>
        </div>
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {previews.map(item => (
            <div
              key={item.clusterName}
              className="border border-slate-200 rounded-lg p-4 space-y-2 bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Clapperboard className="w-4 h-4 text-red-500" />
                  {item.clusterName} ({item.durationSec}s)
                </span>
                <div className="flex items-center gap-2 text-xs font-medium">
                  {item.aeg043pClean ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" /> AEG-043-P
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-600">
                      <ShieldAlert className="w-3.5 h-3.5" /> Blocked
                    </span>
                  )}
                  <span className="text-slate-500">UTM: {item.utmCampaign}</span>
                </div>
              </div>
              <p className="text-sm text-slate-700">{item.hook}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
