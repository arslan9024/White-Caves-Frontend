import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React, { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { loginSuccess } from '../store/authSlice';
import { useUserRole } from './useUserRole';

describe('useUserRole Redux Hook (Context Triad Compliant)', () => {
  const createTestStore = (initialUser?: any) => {
    const store = configureStore({
      reducer: {
        auth: authReducer,
      },
    });

    if (initialUser) {
      store.dispatch(
        loginSuccess({
          user: initialUser,
          token: 'test-token',
        })
      );
    }

    return store;
  };

  it('provides default guest role when not logged in', () => {
    const store = createTestStore();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useUserRole(), { wrapper });
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.activeRole).toBe('guest');
    expect(result.current.isFounder).toBe(false);
  });

  it('detects Founder and grants Access Level 6', () => {
    const store = createTestStore({
      id: 'founder_1',
      email: 'arslanmalikgoraha@gmail.com',
      name: 'Arslan Malik',
      role: 'managing_director',
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useUserRole(), { wrapper });
    expect(result.current.isFounder).toBe(true);
    expect(result.current.isManagingDirector).toBe(true);
    expect(result.current.accessLevel).toBe(6);
    expect(result.current.canAccessModule('Sanctum')).toBe(true);
  });

  it('supports multi-roles and role switching via Redux', () => {
    const store = createTestStore({
      id: 'user_multi',
      email: 'agent@whitecaves.ae',
      role: 'employee',
      roles: ['employee', 'landlord', 'buyer'],
      activeRole: 'employee',
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useUserRole(), { wrapper });
    expect(result.current.activeRole).toBe('employee');
    expect(result.current.roles).toEqual(['employee', 'landlord', 'buyer']);

    act(() => {
      result.current.switchRole('landlord');
    });

    expect(result.current.activeRole).toBe('landlord');
    expect(result.current.canAccessModule('landlord-portal')).toBe(true);
  });
});
