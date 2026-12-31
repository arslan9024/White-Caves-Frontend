import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';

export const SocialApprovalQueue: React.FC = () => {
  const [queue, setQueue] = useState([
    {
      id: 'post_101',
      platform: 'INSTAGRAM',
      cluster: 'Victoria',
      trakheesiPermitNo: '7123456789',
      formAStatus: 'SIGNED',
      aeg043pClean: true,
    },
    {
      id: 'post_102',
      platform: 'TIKTOK',
      cluster: 'Vardon',
      trakheesiPermitNo: null,
      formAStatus: 'DRAFT',
      aeg043pClean: true,
    },
  ]);

  useEffect(() => {
    fetch('/api/marketing/social/posts')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (Array.isArray(data?.posts)) setQueue(data.posts);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-3" data-testid="social-approval-queue">
      {queue.map(item => {
        const canApprove =
          Boolean(item.trakheesiPermitNo) && item.formAStatus === 'SIGNED' && item.aeg043pClean;
        return (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 rounded-lg p-4 bg-white"
          >
            <div>
              <div className="text-sm font-bold text-slate-900">
                {item.platform} · {item.cluster}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Trakheesi: {item.trakheesiPermitNo ?? 'Missing'} · Form A: {item.formAStatus}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> AEG-043-P Clean
              </span>
              <button
                type="button"
                disabled={!canApprove}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold disabled:opacity-40"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold"
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
