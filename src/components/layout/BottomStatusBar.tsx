import React, { useMemo, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, ChevronUp, Home } from 'lucide-react';
import { resolveBreadcrumbSegments } from '../../utils/breadcrumbResolver.fp';
import { CANONICAL_PORTS } from '../../../shared/contracts/ports.constants';
import {
  compactBreadcrumbSegments,
  FOOTER_COLLAPSED_STORAGE_KEY,
  FOOTER_MOBILE_TAB_STORAGE_KEY,
  FooterMobileTab,
  readStoredBoolean,
  sanitizeStatusLogMessage,
  writeStoredValue,
} from './bottomStatusBar.fp';

export interface BottomStatusBarProps {
  statusMessage?: string;
  roleLabel?: string;
  dir?: 'ltr' | 'rtl';
  pathnameOverride?: string;
  onNavigate?: (route: string) => void;
}

const RouterBreadcrumbReader: React.FC<{ onPathChange?: (p: string) => void }> = () => null;

function useSafePathname(override?: string): string {
  const inRouter = useInRouterContext();
  if (override !== undefined) return override;
  if (!inRouter) {
    return typeof window !== 'undefined' ? window.location.pathname : '/';
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useLocation().pathname;
}

function useSafeNavigate(onNavigate?: (route: string) => void): (route: string) => void {
  const inRouter = useInRouterContext();
  if (onNavigate) return onNavigate;
  if (!inRouter) {
    return (route: string) => {
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', route);
      }
    };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = useNavigate();
  return (route: string) => navigate(route);
}

export const BottomStatusBar: React.FC<BottomStatusBarProps> = ({
  statusMessage = 'System operational · AEG-043-P privacy masking active',
  roleLabel = 'AEGIS V6.0',
  dir,
  pathnameOverride,
  onNavigate,
}) => {
  const resolvedDir =
    dir ??
    (typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr');

  const pathname = useSafePathname(pathnameOverride);
  const goTo = useSafeNavigate(onNavigate);

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() =>
    readStoredBoolean(FOOTER_COLLAPSED_STORAGE_KEY, false)
  );
  const [mobileTab, setMobileTab] = useState<FooterMobileTab>(() => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? window.localStorage?.getItem(FOOTER_MOBILE_TAB_STORAGE_KEY)
          : null;
      return saved === 'status' ? 'status' : 'breadcrumbs';
    } catch {
      return 'breadcrumbs';
    }
  });

  const toggleCollapsed = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      writeStoredValue(FOOTER_COLLAPSED_STORAGE_KEY, String(next));
      return next;
    });
  };

  const handleMobileTab = (tab: FooterMobileTab) => {
    setMobileTab(tab);
    writeStoredValue(FOOTER_MOBILE_TAB_STORAGE_KEY, tab);
  };

  const safeMessage = sanitizeStatusLogMessage(statusMessage);
  const segments = useMemo(() => resolveBreadcrumbSegments(pathname), [pathname]);
  const compactSegments = useMemo(() => compactBreadcrumbSegments(segments, 4), [segments]);

  if (isCollapsed) {
    return (
      <div
        className="fixed bottom-2 end-3 z-40"
        dir={resolvedDir}
        data-testid="bottom-status-bar-collapsed"
      >
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label="Expand footer bar"
          data-testid="footer-expand-btn"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 shadow-sm hover:border-[#EF4444] hover:text-[#EF4444] text-xs font-medium transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <footer
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 text-slate-700 dark:text-slate-200 backdrop-blur-sm text-xs"
      data-testid="bottom-status-bar"
      dir={resolvedDir}
      role="status"
      aria-live="polite"
    >
      <RouterBreadcrumbReader />

      {/* Mobile (< md) mode switcher */}
      <div className="flex md:hidden items-center justify-between px-3 py-1 border-b border-slate-200 dark:border-slate-800">
        <div className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-900 p-0.5">
          <button
            type="button"
            onClick={() => handleMobileTab('breadcrumbs')}
            data-testid="footer-mobile-tab-breadcrumbs"
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              mobileTab === 'breadcrumbs'
                ? 'bg-white dark:bg-slate-800 text-[#EF4444] shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Breadcrumbs
          </button>
          <button
            type="button"
            onClick={() => handleMobileTab('status')}
            data-testid="footer-mobile-tab-status"
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              mobileTab === 'status'
                ? 'bg-white dark:bg-slate-800 text-[#EF4444] shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Status
          </button>
        </div>

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label="Collapse footer bar"
          data-testid="footer-collapse-btn-mobile"
          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
        >
          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Adaptive Flex Main Row */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 min-h-[34px]">
        {/* Left: Adaptive Flex Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          data-testid="footer-breadcrumbs"
          className={`flex-1 min-w-0 items-center gap-1 overflow-hidden pe-2 md:border-e md:border-slate-200 dark:md:border-slate-800 ${
            mobileTab === 'breadcrumbs' ? 'flex' : 'hidden md:flex'
          }`}
        >
          {compactSegments.map((seg, idx) => (
            <React.Fragment key={seg.id}>
              {idx > 0 && (
                <ChevronRight
                  className="w-3 h-3 text-slate-400 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                onClick={() => goTo(seg.route)}
                aria-current={seg.isActive ? 'page' : undefined}
                data-testid={`footer-breadcrumb-${seg.id}`}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded truncate max-w-[160px] transition-colors ${
                  seg.isActive
                    ? 'text-[#EF4444] font-semibold bg-red-50 dark:bg-red-950/30'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {idx === 0 && <Home className="w-3 h-3 shrink-0" aria-hidden="true" />}
                <span className="truncate">{seg.label}</span>
              </button>
            </React.Fragment>
          ))}
        </nav>

        {/* Right: System Status Bar */}
        <div
          data-testid="footer-status-panel"
          className={`shrink-0 md:max-w-[45%] items-center justify-end gap-2 ps-1 ${
            mobileTab === 'status' ? 'flex w-full justify-between md:w-auto' : 'hidden md:flex'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-900 dark:text-white shrink-0">
              :{CANONICAL_PORTS.server}
            </span>
            <span className="truncate text-slate-500 dark:text-slate-400" title={safeMessage}>
              {safeMessage}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium text-[11px]">
              {roleLabel}
            </span>
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse footer bar"
              data-testid="footer-collapse-btn"
              className="hidden md:inline-flex p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
            >
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default BottomStatusBar;
