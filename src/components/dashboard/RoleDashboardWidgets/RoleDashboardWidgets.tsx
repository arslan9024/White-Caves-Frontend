import React, { useMemo } from 'react';
import { LayoutGrid } from 'lucide-react';
import type { DashboardRole } from '../../../config/dashboardConfigs';
import { ROLE_WIDGET_COPY } from './widgetRegistry.data';
import { getWidgetsForRole } from './widgetRegistry.fp';

export interface RoleDashboardWidgetsProps {
  role: DashboardRole;
}

export const RoleDashboardWidgets: React.FC<RoleDashboardWidgetsProps> = ({ role }) => {
  const widgets = useMemo(() => getWidgetsForRole(role), [role]);

  return (
    <section
      data-testid="role-dashboard-widgets"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <header className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <LayoutGrid className="h-5 w-5 text-red-500" />
          {ROLE_WIDGET_COPY.heading}
        </h2>
        <span
          data-testid="active-dashboard-role"
          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-700"
        >
          {role}
        </span>
      </header>

      {widgets.length === 0 ? (
        <p className="text-sm text-slate-500">{ROLE_WIDGET_COPY.emptyMessage}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {widgets.map(widget => (
            <article
              key={widget.id}
              data-testid={`role-widget-${widget.id}`}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">{widget.title}</h3>
                <span className="text-xs font-medium uppercase text-slate-500">
                  {widget.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{widget.description}</p>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-xl font-bold text-slate-900">{widget.metricValue}</span>
                <span className="text-xs font-medium text-emerald-600">{widget.metricTrend}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default RoleDashboardWidgets;
