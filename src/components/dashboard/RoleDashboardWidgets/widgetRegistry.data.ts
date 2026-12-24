import type { RoleWidgetDefinition } from './widgetRegistry.types';

export const ROLE_WIDGET_REGISTRY: readonly RoleWidgetDefinition[] = [
  {
    id: 'kpi-overview',
    title: 'KPI Overview',
    description: 'Executive revenue, EBITDA, and portfolio yield summary',
    category: 'kpi',
    allowedRoles: ['owner', 'manager'],
    metricValue: 'AED 48.2M',
    metricTrend: '+14.2% MoM',
  },
  {
    id: 'my-leads',
    title: 'My Active Leads',
    description: 'Assigned buyer and tenant inquiries requiring follow-up',
    category: 'pipeline',
    allowedRoles: ['agent', 'manager'],
    metricValue: '24',
    metricTrend: '6 due today',
  },
  {
    id: 'pipeline-health',
    title: 'Pipeline Health',
    description: 'Stage-by-stage deal velocity and conversion bottlenecks',
    category: 'pipeline',
    allowedRoles: ['owner', 'manager', 'agent'],
    metricValue: '82%',
    metricTrend: 'On target',
  },
  {
    id: 'dld-compliance',
    title: 'DLD & Ejari Compliance',
    description: 'Pending RERA form verifications and Trakheesi renewals',
    category: 'compliance',
    allowedRoles: ['owner', 'admin', 'manager'],
    metricValue: '99.1%',
    metricTrend: '2 pending',
  },
  {
    id: 'system-health',
    title: 'System Health',
    description: 'API latency, webhook queue, and auth service uptime',
    category: 'operations',
    allowedRoles: ['admin'],
    metricValue: '99.98%',
    metricTrend: '38ms avg',
  },
] as const;

export const ROLE_WIDGET_COPY = {
  heading: 'Role Dashboard Widgets',
  emptyMessage: 'No widgets configured for this role.',
} as const;
