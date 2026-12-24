import type { DashboardRole } from '../../../config/dashboardConfigs';

export type WidgetCategory = 'kpi' | 'pipeline' | 'compliance' | 'operations';

export interface RoleWidgetDefinition {
  id: string;
  title: string;
  description: string;
  category: WidgetCategory;
  allowedRoles: readonly DashboardRole[];
  metricValue: string;
  metricTrend: string;
}
