import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthSessionProvider, useAuthActions, useAuthState } from './AuthSessionContext';
import { RequireFloor } from '../components/auth/RequireFloor';
import type { RbacUser } from '../domain/rbac/rbac.fp';

const mdUser: RbacUser = {
  id: 'md-01',
  role: 'MANAGING_DIRECTOR',
  floor: 13,
  permissions: ['*'],
};

const ActionsOnlyConsumer: React.FC<{ onRender: () => void }> = React.memo(({ onRender }) => {
  onRender();
  const { setSession, clearSession, switchRole } = useAuthActions();
  return (
    <div>
      <button onClick={() => setSession(mdUser)}>Login MD</button>
      <button onClick={() => switchRole('BROKER', 2, ['leads:read'])}>Switch Broker</button>
      <button onClick={clearSession}>Logout</button>
    </div>
  );
});

const StateConsumer: React.FC = () => {
  const { user, isAuthenticated } = useAuthState();
  return (
    <div data-testid="auth-status">
      {isAuthenticated ? `${user?.role}:${user?.floor}` : 'guest'}
    </div>
  );
};

describe('AuthSessionContext & RequireFloor', () => {
  it('handles login, role switch, logout reset, and RequireFloor guards', () => {
    let actionsRenderCount = 0;
    render(
      <AuthSessionProvider skipHydration>
        <ActionsOnlyConsumer
          onRender={() => {
            actionsRenderCount += 1;
          }}
        />
        <StateConsumer />
        <RequireFloor minFloor={10} fallback={<span data-testid="denied">Denied</span>}>
          <span data-testid="exec-panel">Executive Panel</span>
        </RequireFloor>
      </AuthSessionProvider>
    );

    expect(screen.getByTestId('auth-status').textContent).toBe('guest');
    expect(screen.getByTestId('denied')).toBeTruthy();

    fireEvent.click(screen.getByText('Login MD'));
    expect(screen.getByTestId('auth-status').textContent).toBe('MANAGING_DIRECTOR:13');
    expect(screen.getByTestId('exec-panel')).toBeTruthy();

    fireEvent.click(screen.getByText('Switch Broker'));
    expect(screen.getByTestId('auth-status').textContent).toBe('BROKER:2');
    expect(screen.getByTestId('denied')).toBeTruthy();

    fireEvent.click(screen.getByText('Logout'));
    expect(screen.getByTestId('auth-status').textContent).toBe('guest');

    // Actions-only consumer must not re-render on state transitions
    expect(actionsRenderCount).toBe(1);
  });
});
