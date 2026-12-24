import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { filterWidgetsByCategory, getWidgetsForRole } from './widgetRegistry.fp';
import { RoleDashboardWidgets } from './RoleDashboardWidgets';

describe('RoleDashboardWidgets & widgetRegistry', () => {
  it('filters widgets strictly by role', () => {
    const adminWidgets = getWidgetsForRole('admin');
    const agentWidgets = getWidgetsForRole('agent');

    expect(adminWidgets.some(w => w.id === 'system-health')).toBe(true);
    expect(adminWidgets.some(w => w.id === 'my-leads')).toBe(false);

    expect(agentWidgets.some(w => w.id === 'my-leads')).toBe(true);
    expect(agentWidgets.some(w => w.id === 'system-health')).toBe(false);
  });

  it('filters widgets by category', () => {
    const ownerWidgets = getWidgetsForRole('owner');
    const compliance = filterWidgetsByCategory(ownerWidgets, 'compliance');
    expect(compliance).toHaveLength(1);
    expect(compliance[0].id).toBe('dld-compliance');
  });

  it('renders only authorized widgets for the given role', () => {
    render(<RoleDashboardWidgets role="agent" />);
    expect(screen.getByTestId('role-widget-my-leads')).toBeTruthy();
    expect(screen.queryByTestId('role-widget-system-health')).toBeNull();
  });
});
