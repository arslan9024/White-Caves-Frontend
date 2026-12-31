import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Send } from 'lucide-react';

export const SocialPostComposer: React.FC = () => {
  const [platform, setPlatform] = useState<'INSTAGRAM' | 'TIKTOK' | 'FACEBOOK' | 'LINKEDIN' | 'X'>(
    'INSTAGRAM'
  );
  const [clusterName, setClusterName] = useState('Victoria');
  const [trakheesiPermitNo, setTrakheesiPermitNo] = useState('');
  const [caption, setCaption] = useState('');

  const hasPrivacyLeak = /\b(door\s*no|plot\s*no|dewa|sd\s*no|white\s*caves)\b/i.test(caption);
  const reraReady = trakheesiPermitNo.trim().length > 0;

  return (
    <div className="space-y-4" data-testid="social-post-composer">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block text-sm font-medium text-slate-700">
          Platform
          <select
            value={platform}
            onChange={e => setPlatform(e.target.value as typeof platform)}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="INSTAGRAM">Instagram Reels</option>
            <option value="TIKTOK">TikTok</option>
            <option value="FACEBOOK">Facebook</option>
            <option value="LINKEDIN">LinkedIn</option>
            <option value="X">X (Twitter)</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          DAMAC Hills 2 Cluster
          <input
            type="text"
            value={clusterName}
            onChange={e => setClusterName(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Trakheesi Permit No.
          <input
            type="text"
            placeholder="e.g. 7123456789"
            value={trakheesiPermitNo}
            onChange={e => setTrakheesiPermitNo(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Caption (AEG-043-P Guarded)
        <textarea
          rows={4}
          value={caption}
          onChange={e => setCaption(e.target.value)}
          placeholder="Describe the community lifestyle and cluster highlights (no door/plot/DEWA numbers or agency branding)..."
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3 text-xs font-medium">
          {hasPrivacyLeak ? (
            <span className="inline-flex items-center gap-1 text-red-600">
              <ShieldAlert className="w-4 h-4" />
              AEG-043-P Leak Detected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              AEG-043-P Clean
            </span>
          )}
          <span className={reraReady ? 'text-emerald-700' : 'text-amber-700'}>
            {reraReady ? 'Trakheesi Ready' : 'Trakheesi Required for Property Posts'}
          </span>
        </div>

        <button
          type="button"
          disabled={hasPrivacyLeak || !caption.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>Queue for Approval</span>
        </button>
      </div>
    </div>
  );
};
