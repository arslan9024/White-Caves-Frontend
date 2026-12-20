import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionProvider, useAuthActions, useAuthState } from './AuthSessionContext';
import { RequireFloor } from '../components/auth/RequireFloor';
import type { RbacUser } from '../domain/rbac/rbac.fp';
import * as socketAuthSync from '../services/socketAuthSync';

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

describe('AuthSessionContext socket auth synchronization (AEG-003)', () => {
  beforeEach(() => {
    socketAuthSync.clearAllStoredAuthTokens();
    socketAuthSync.syncSocketAuthToken(null);
    localStorage.clear();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('triggers syncSocketAuthToken on setSession (login) and clearSession (logout)', () => {
    const syncSpy = vi.spyOn(socketAuthSync, 'syncSocketAuthToken');
    const clearTokensSpy = vi.spyOn(socketAuthSync, 'clearAllStoredAuthTokens');

    const LoginWithTokenButton: React.FC = () => {
      const { setSession, clearSession } = useAuthActions();
      return (
        <div>
          <button onClick={() => setSession(mdUser, 'jwt-login-123')}>Login With Token</button>
          <button onClick={clearSession}>Logout Session</button>
        </div>
      );
    };

    render(
      <AuthSessionProvider skipHydration>
        <LoginWithTokenButton />
        <StateConsumer />
      </AuthSessionProvider>
    );

    localStorage.setItem('wc_auth_token', 'wc-tok');
    localStorage.setItem('token', 'tok');
    localStorage.setItem('whitecaves_token', 'wc-legacy');

    fireEvent.click(screen.getByText('Login With Token'));
    expect(syncSpy).toHaveBeenCalledWith('jwt-login-123');
    expect(screen.getByTestId('auth-status').textContent).toBe('MANAGING_DIRECTOR:13');

    fireEvent.click(screen.getByText('Logout Session'));
    expect(clearTokensSpy).toHaveBeenCalledTimes(1);
    expect(syncSpy).toHaveBeenCalledWith(null);
    expect(localStorage.getItem('wc_auth_token')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('whitecaves_token')).toBeNull();
  });

  it('triggers syncSocketAuthToken on /api/auth/me hydration with stored token', async () => {
    localStorage.setItem('wc_auth_token', 'hydrated-jwt-456');
    const syncSpy = vi.spyOn(socketAuthSync, 'syncSocketAuthToken');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ user: mdUser }),
      })
    );

    render(
      <AuthSessionProvider>
        <StateConsumer />
      </AuthSessionProvider>
    );

    await waitFor(() =>
      expect(screen.getByTestId('auth-status').textContent).toBe('MANAGING_DIRECTOR:13')
    );
    expect(syncSpy).toHaveBeenCalledWith('hydrated-jwt-456');
  });
});
