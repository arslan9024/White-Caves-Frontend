import type { DashboardRole } from '../../../config/dashboardConfigs';
import { ROLE_WIDGET_REGISTRY } from './widgetRegistry.data';
import type { RoleWidgetDefinition, WidgetCategory } from './widgetRegistry.types';

export function getWidgetsForRole(
  role: DashboardRole,
  registry: readonly RoleWidgetDefinition[] = ROLE_WIDGET_REGISTRY
): readonly RoleWidgetDefinition[] {
  return registry.filter(widget => widget.allowedRoles.includes(role));
}

export function filterWidgetsByCategory(
  widgets: readonly RoleWidgetDefinition[],
  category: WidgetCategory | 'all'
): readonly RoleWidgetDefinition[] {
  if (category === 'all') return widgets;
  return widgets.filter(widget => widget.category === category);
}
