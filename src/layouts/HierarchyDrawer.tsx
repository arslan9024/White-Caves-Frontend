import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { WORKSPACE_VIEWS } from './UnifiedWorkspaceLayout.data';

export interface HierarchyDrawerProps {
  readonly activeNodeId: string | null;
  readonly hierarchyPath: readonly string[];
  readonly isMobileOrTablet: boolean;
  readonly onClose: () => void;
  readonly onNavigate: (route: string) => void;
}

export const HierarchyDrawer: React.FC<HierarchyDrawerProps> = ({
  activeNodeId,
  hierarchyPath,
  isMobileOrTablet,
  onClose,
  onNavigate,
}) => {
  if (!activeNodeId) return null;

  const matchedView = WORKSPACE_VIEWS.find(v => v.id === activeNodeId || v.code === activeNodeId);

  const subItems = matchedView?.subItems ?? [];

  return (
    <aside
      data-testid="hierarchy-drawer"
      aria-label="Hierarchy Navigation Drawer"
      className={
        isMobileOrTablet
          ? 'fixed inset-y-0 left-0 z-[1050] w-80 max-w-[85vw] bg-white border-r border-slate-200 shadow-2xl flex flex-col pt-[68px]'
          : 'w-72 shrink-0 bg-white border-r border-slate-200 shadow-sm flex flex-col h-full'
      }
    >
      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={onClose}
            data-testid="hierarchy-drawer-back"
            aria-label="Back"
            className="min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          {hierarchyPath.map((segment, idx) => (
            <React.Fragment key={`${segment}-${idx}`}>
              {idx > 0 && <ChevronRight size={12} className="shrink-0 text-slate-400" />}
              <span className="truncate text-slate-800">{segment}</span>
            </React.Fragment>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          data-testid="hierarchy-drawer-close"
          aria-label="Close Hierarchy Drawer"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Child Tree List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {subItems.length > 0 ? (
          subItems.map(item => (
            <button
              key={item.id}
              type="button"
              data-testid={`hierarchy-leaf-${item.id}`}
              onClick={() => {
                onNavigate('/dashboard');
                if (isMobileOrTablet) onClose();
              }}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-left text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
            >
              <span className="truncate">{item.label}</span>
              <ChevronRight size={14} className="shrink-0 text-slate-400" />
            </button>
          ))
        ) : (
          <div className="px-3 py-4 text-xs text-slate-500">No nested sub-items for this node.</div>
        )}
      </div>
    </aside>
  );
};

export default HierarchyDrawer;
