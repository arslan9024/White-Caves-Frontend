// src/components/navigation/GlobalBreadcrumbBar.tsx
import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { resolveBreadcrumbSegments, resolveParentRoute } from '../../utils/breadcrumbResolver.fp';

interface GlobalBreadcrumbBarProps {
  onNavigate?: (route: string) => void;
}

export const GlobalBreadcrumbBar: React.FC<GlobalBreadcrumbBarProps> = React.memo(
  ({ onNavigate }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const segments = useMemo(
      () => resolveBreadcrumbSegments(location.pathname),
      [location.pathname]
    );
    const parentRoute = useMemo(() => resolveParentRoute(segments), [segments]);

    const goTo = (route: string) => {
      if (onNavigate) {
        onNavigate(route);
      } else {
        navigate(route);
      }
    };

    return (
      <nav
        aria-label="Global Breadcrumb"
        data-testid="global-breadcrumb-bar"
        className="w-full flex items-center justify-between gap-3 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
      >
        <div className="flex items-center flex-wrap gap-1 min-w-0">
          {segments.map((seg, idx) => (
            <React.Fragment key={seg.id}>
              {idx > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={() => goTo(seg.route)}
                aria-current={seg.isActive ? 'page' : undefined}
                data-testid={`global-breadcrumb-${seg.id}`}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-medium transition-colors ${
                  seg.isActive
                    ? 'text-[#E31E24] bg-red-50 dark:bg-red-950/30 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {idx === 0 && <Home className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{seg.label}</span>
              </button>
            </React.Fragment>
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(parentRoute)}
          data-testid="global-breadcrumb-back"
          className="inline-flex items-center gap-1 ps-2.5 pe-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#E31E24] hover:text-[#E31E24] transition-colors shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>
      </nav>
    );
  }
);
