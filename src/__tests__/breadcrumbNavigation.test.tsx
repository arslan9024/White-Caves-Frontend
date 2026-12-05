// src/__tests__/breadcrumbNavigation.test.tsx
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { GlobalBreadcrumbBar } from '../components/navigation/GlobalBreadcrumbBar';

const PathProbe: React.FC = () => {
  const location = useLocation();
  return <div data-testid="current-path">{location.pathname}</div>;
};

describe('GlobalBreadcrumbBar', () => {
  it('renders 4 levels for nested server-status tui-console workbench route', () => {
    render(
      <MemoryRouter initialEntries={['/server-status/tui-console/workbench']}>
        <GlobalBreadcrumbBar />
        <PathProbe />
      </MemoryRouter>
    );

    expect(screen.getByTestId('global-breadcrumb-root-hq')).toHaveTextContent('White Caves HQ');
    expect(screen.getByTestId('global-breadcrumb-seg-0-server-status')).toHaveTextContent(
      'Server Status'
    );
    expect(screen.getByTestId('global-breadcrumb-seg-1-tui-console')).toHaveTextContent(
      'TUI Console'
    );
    expect(screen.getByTestId('global-breadcrumb-seg-2-workbench')).toHaveTextContent(
      'Split Workbench'
    );
    expect(screen.getByTestId('global-breadcrumb-seg-2-workbench')).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('navigates client-side when clicking a parent breadcrumb segment without reloading', () => {
    const reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { ...window.location, reload: reloadSpy },
      writable: true,
    });

    render(
      <MemoryRouter initialEntries={['/server-status/tui-console/logs']}>
        <GlobalBreadcrumbBar />
        <Routes>
          <Route path="*" element={<PathProbe />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByTestId('global-breadcrumb-seg-0-server-status'));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/server-status/overview');
    expect(reloadSpy).not.toHaveBeenCalled();
  });

  it('steps up one level when clicking the Back button', () => {
    render(
      <MemoryRouter initialEntries={['/server-status/tui-console/campaigns']}>
        <GlobalBreadcrumbBar />
        <Routes>
          <Route path="*" element={<PathProbe />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByTestId('global-breadcrumb-back'));
    expect(screen.getByTestId('current-path')).toHaveTextContent(
      '/server-status/tui-console/workbench'
    );
  });
});
