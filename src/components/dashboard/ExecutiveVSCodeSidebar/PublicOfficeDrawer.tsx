import React, { FC } from 'react';
import { Building2, ChevronDown, ChevronRight } from 'lucide-react';

export interface PublicDrawerItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: React.ReactNode;
  readonly children?: readonly PublicDrawerItem[];
}

export interface PublicOfficeDrawerProps {
  readonly isOpen: boolean;
  readonly onToggleOpen: () => void;
  readonly items: readonly PublicDrawerItem[];
  readonly activeItemId?: string;
  readonly onSelectItem?: (id: string) => void;
}

export const PublicOfficeDrawer: FC<PublicOfficeDrawerProps> = ({
  isOpen,
  onToggleOpen,
  items,
  activeItemId,
  onSelectItem,
}) => {
  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({
    overview: true,
    tui: true,
  });

  return (
    <>
      <div
        data-testid="sidebar-public-office-bar"
        className="w-12 shrink-0 flex flex-col items-center py-2 bg-slate-100 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800"
      >
        <button
          type="button"
          data-testid="sidebar-office-icon"
          title="White Caves Office"
          aria-label="White Caves Office"
          aria-expanded={isOpen}
          onClick={onToggleOpen}
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-red-600 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-red-500 transition-colors cursor-pointer"
        >
          <Building2 size={20} />
        </button>
      </div>
      {isOpen && (
        <div
          data-testid="sidebar-public-office-drawer"
          className="flex-1 min-w-0 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col p-3 gap-1.5 overflow-y-auto"
        >
          <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            White Caves Office
          </div>
          {items.map(item => {
            const isActive = item.id === activeItemId;
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isExpanded = expandedGroups[item.id] ?? true;
            return (
              <div key={item.id} className="space-y-1">
                <div
                  className={`w-full min-h-[44px] flex items-center justify-between gap-1 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-red-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    data-testid={`public-drawer-item-${item.id}`}
                    onClick={() => onSelectItem?.(item.id)}
                    className="flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2 text-left cursor-pointer"
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                  {hasChildren && (
                    <button
                      type="button"
                      data-testid={`public-drawer-toggle-${item.id}`}
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
                      onClick={() =>
                        setExpandedGroups(prev => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="p-2 mr-1 rounded-lg opacity-75 hover:opacity-100 cursor-pointer shrink-0"
                    >
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                  )}
                </div>
                {hasChildren && isExpanded && (
                  <div className="pl-4 space-y-0.5 border-l border-slate-200 dark:border-slate-800 ml-3">
                    {item.children!.map(child => {
                      const isChildActive = child.id === activeItemId;
                      const hasGrandChildren = Boolean(child.children && child.children.length > 0);
                      const isChildExpanded = expandedGroups[child.id] ?? true;
                      return (
                        <div key={child.id} className="space-y-0.5">
                          <button
                            type="button"
                            data-testid={`public-drawer-item-${child.id}`}
                            aria-expanded={hasGrandChildren ? isChildExpanded : undefined}
                            onClick={() => {
                              if (hasGrandChildren) {
                                setExpandedGroups(prev => ({
                                  ...prev,
                                  [child.id]: !prev[child.id],
                                }));
                              }
                              onSelectItem?.(child.id);
                            }}
                            className={`w-full min-h-[36px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium transition-colors cursor-pointer ${
                              isChildActive
                                ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {child.icon}
                              <span className="truncate">{child.label}</span>
                            </span>
                            {hasGrandChildren &&
                              (isChildExpanded ? (
                                <ChevronDown size={12} className="shrink-0 opacity-75" />
                              ) : (
                                <ChevronRight size={12} className="shrink-0 opacity-75" />
                              ))}
                          </button>
                          {hasGrandChildren && isChildExpanded && (
                            <div className="pl-3 space-y-0.5 border-l border-slate-200 dark:border-slate-800 ml-2.5">
                              {child.children!.map(grandChild => {
                                const isGrandChildActive = grandChild.id === activeItemId;
                                return (
                                  <button
                                    key={grandChild.id}
                                    type="button"
                                    data-testid={`public-drawer-item-${grandChild.id}`}
                                    onClick={() => onSelectItem?.(grandChild.id)}
                                    className={`w-full min-h-[32px] flex items-center gap-2 px-2 py-1 rounded-md text-left text-[11px] font-medium transition-colors cursor-pointer ${
                                      isGrandChildActive
                                        ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold'
                                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                    }`}
                                  >
                                    {grandChild.icon}
                                    <span className="truncate">{grandChild.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};
