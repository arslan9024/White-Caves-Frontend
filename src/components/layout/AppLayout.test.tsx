import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import appReducer from '../../store/appSlice';

vi.mock('../dashboard/DashboardHeader', () => ({
  default: () => <div data-testid="dashboard-header">DashboardHeader</div>,
}));

vi.mock('./MainNavBar/MainNavBar', () => ({
  default: () => <div data-testid="main-nav-bar">MainNavBar</div>,
}));

vi.mock('./AssistantHubSidebar/AssistantHubSidebar', () => ({
  default: () => <div data-testid="assistant-hub-sidebar">AssistantHubSidebar</div>,
}));

vi.mock('../dashboard/MainGridView/MainGridView', () => ({
  default: () => <div data-testid="main-grid-view">MainGridView</div>,
}));

import AppLayout from './AppLayout/AppLayout';

describe('AppLayout', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the dashboard app wrapper and layout regions', () => {
    const store = configureStore({ reducer: { app: appReducer } });
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <AppLayout>
            <div data-testid="child-content">Hello</div>
          </AppLayout>
        </MemoryRouter>
      </Provider>
    );

    expect(container.querySelector('.dashboard-app-wrapper')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-header')).toBeInTheDocument();
    expect(screen.getByTestId('main-nav-bar')).toBeInTheDocument();
    expect(screen.getByTestId('assistant-hub-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('main-grid-view')).toBeInTheDocument();
  });

  it('renders MainGridView when no children are provided', () => {
    const store = configureStore({ reducer: { app: appReducer } });
    render(
      <Provider store={store}>
        <MemoryRouter>
          <AppLayout />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByTestId('main-grid-view')).toBeInTheDocument();
  });
});
