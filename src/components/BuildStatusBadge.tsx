import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiUrl } from '../config/constants';
import { executeApiFetch } from '../hooks/api/apiFetchCore.fp';

export const BuildStatusBadge: React.FC = () => {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        await executeApiFetch({
          url: getApiUrl('/api/aegis/health'),
          method: 'GET',
          maxRetries: 0,
        });
        if (active) setApiOnline(true);
      } catch {
        if (active) setApiOnline(false);
      }
    };
    void check();
    const timer = window.setInterval(check, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';
  const sha = typeof __GIT_SHA__ !== 'undefined' ? __GIT_SHA__ : 'dev';

  return (
    <Link
      to="/dashboard/server-status"
      title={`Build v${version} (${sha})`}
      className="fixed bottom-2 right-2 z-40 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur px-2.5 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300 shadow-sm hover:border-red-400 transition-colors"
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          apiOnline === null
            ? 'bg-slate-400 animate-pulse'
            : apiOnline
              ? 'bg-emerald-500'
              : 'bg-red-500'
        }`}
      />
      <span>v{version}</span>
      <span className="text-slate-400">·</span>
      <span>{sha}</span>
    </Link>
  );
};
