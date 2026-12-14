import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSubdomainIngress } from './useSubdomainIngress';

const mockNavigate = vi.fn();
const mockUseAppSelector = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/', search: window.location.search || '' }),
}));

vi.mock('../store/store', () => ({
  useAppSelector: (selector: (s: unknown) => unknown) => mockUseAppSelector(selector),
}));

describe('useSubdomainIngress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects unauthenticated user on tenant.whitecaves.com to auth.whitecaves.com', () => {
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'tenant.whitecaves.com',
        origin: 'https://tenant.whitecaves.com',
        search: '',
        href: 'https://tenant.whitecaves.com/',
        replace: vi.fn(),
      },
      writable: true,
    });

    mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
      const fakeState = { user: { currentUser: null, isLoading: false } };
      return selector(fakeState);
    });

    renderHook(() => useSubdomainIngress());
    expect(window.location.replace).toHaveBeenCalledWith(
      'https://auth.whitecaves.com?redirect=https%3A%2F%2Ftenant.whitecaves.com'
    );
  });

  it('redirects authenticated user on auth.whitecaves.com via resolvePostLoginDestination', () => {
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'auth.whitecaves.com',
        origin: 'https://auth.whitecaves.com',
        search: '?redirect=https%3A%2F%2Fbuyer.whitecaves.com',
        href: 'https://auth.whitecaves.com/?redirect=https%3A%2F%2Fbuyer.whitecaves.com',
        replace: vi.fn(),
      },
      writable: true,
    });

    mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
      const fakeState = {
        user: {
          currentUser: { id: 'u1', role: 'tenant', roles: ['tenant', 'buyer'] },
          isLoading: false,
        },
      };
      return selector(fakeState);
    });

    renderHook(() => useSubdomainIngress());
    expect(window.location.replace).toHaveBeenCalledWith('https://buyer.whitecaves.com');
  });
});
