import { describe, it, expect } from 'vitest';
import { computeNextNavState, createInitialNavState } from './navigation.fp';

describe('navigation.fp — Pure Root Workspace & Dual-Sidebar Reducer', () => {
  it('switches to AICC_SANCTUM, opens Right Sidebar, and collapses Left Sidebar on mobile', () => {
    const initial = createInitialNavState(true);
    const withLeftOpen = computeNextNavState(initial, {
      type: 'TOGGLE_SIDEBAR',
      side: 'LEFT',
    });
    expect(withLeftOpen.isLeftSidebarOpen).toBe(true);

    const next = computeNextNavState(withLeftOpen, {
      type: 'SELECT_ROOT_WORKSPACE',
      workspaceId: 'AICC_SANCTUM',
    });

    expect(next.activeWorkspace).toBe('AICC_SANCTUM');
    expect(next.isRightSidebarOpen).toBe(true);
    expect(next.isLeftSidebarOpen).toBe(false);
    expect(next.isRootDropdownOpen).toBe(false);
    expect(next.activeDrawerNodeId).toBeNull();
  });

  it('toggles Left and Right sidebars mutually exclusively on mobile/tablet', () => {
    const initial = createInitialNavState(true);
    const leftOpen = computeNextNavState(initial, {
      type: 'TOGGLE_SIDEBAR',
      side: 'LEFT',
    });
    expect(leftOpen.isLeftSidebarOpen).toBe(true);
    expect(leftOpen.isRightSidebarOpen).toBe(false);

    const rightOpen = computeNextNavState(leftOpen, {
      type: 'TOGGLE_SIDEBAR',
      side: 'RIGHT',
    });
    expect(rightOpen.isRightSidebarOpen).toBe(true);
    expect(rightOpen.isLeftSidebarOpen).toBe(false);
  });

  it('opens and toggles hierarchical drawer with breadcrumb path', () => {
    const initial = createInitialNavState(false);
    const opened = computeNextNavState(initial, {
      type: 'OPEN_HIERARCHY_DRAWER',
      nodeId: 'VIEW-06',
      hierarchyPath: ['HQ', 'Floor 6: Sales', 'Leasing'],
    });
    expect(opened.activeDrawerNodeId).toBe('VIEW-06');
    expect(opened.activeDrawerPath).toEqual(['HQ', 'Floor 6: Sales', 'Leasing']);

    const toggledClosed = computeNextNavState(opened, {
      type: 'OPEN_HIERARCHY_DRAWER',
      nodeId: 'VIEW-06',
      hierarchyPath: ['HQ', 'Floor 6: Sales', 'Leasing'],
    });
    expect(toggledClosed.activeDrawerNodeId).toBeNull();
    expect(toggledClosed.activeDrawerPath).toEqual([]);
  });
});
