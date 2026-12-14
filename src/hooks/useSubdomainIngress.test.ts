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

  it.each(['tenant', 'landlord', 'buyer', 'seller'] as const)(
    'redirects unauthenticated user on %s.whitecaves.com to auth.whitecaves.com preserving return origin',
    role => {
      Object.defineProperty(window, 'location', {
        value: {
          hostname: `${role}.whitecaves.com`,
          origin: `https://${role}.whitecaves.com`,
          search: '',
          href: `https://${role}.whitecaves.com/`,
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
        `https://auth.whitecaves.com?redirect=${encodeURIComponent(`https://${role}.whitecaves.com`)}`
      );
    }
  );

  it('rejects untrusted external redirect URL on auth.whitecaves.com and routes to user role subdomain', () => {
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'auth.whitecaves.com',
        origin: 'https://auth.whitecaves.com',
        search: '?redirect=https%3A%2F%2Fevil.example.com%2Fphish',
        href: 'https://auth.whitecaves.com/?redirect=https%3A%2F%2Fevil.example.com%2Fphish',
        replace: vi.fn(),
      },
      writable: true,
    });

    mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
      const fakeState = {
        user: {
          currentUser: { id: 'u2', role: 'landlord', roles: ['landlord'] },
          isLoading: false,
        },
      };
      return selector(fakeState);
    });

    renderHook(() => useSubdomainIngress());
    expect(window.location.replace).toHaveBeenCalledWith('https://landlord.whitecaves.com');
  });
});
