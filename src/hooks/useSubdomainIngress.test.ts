import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSubdomainIngress } from './useSubdomainIngress';
import { buildSsoHandoffUrl } from '../utils/routing/ssoHandoff.fp';

const mockNavigate = vi.fn();
const mockUseAppSelector = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/', search: window.location.search || '' }),
}));

vi.mock('../store/store', () => ({
  useAppDispatch: () => vi.fn(),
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
      'https://auth.whitecaves.com?redirect=https%3A%2F%2Ftenant.whitecaves.com%2F'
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
    expect(window.location.replace).toHaveBeenCalledWith(
      expect.stringContaining('https://buyer.whitecaves.com/#wc_sso=')
    );
  });

  it.each(['tenant', 'landlord', 'buyer', 'seller', 'captain'] as const)(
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
        `https://auth.whitecaves.com?redirect=${encodeURIComponent(`https://${role}.whitecaves.com/`)}`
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
    expect(window.location.replace).toHaveBeenCalledWith(
      expect.stringContaining('https://landlord.whitecaves.com/#wc_sso=')
    );
  });

  it('redirects authenticated CAPTAIN/HUNTER user (Mr. Jerry) from app.whitecaves.com and whitecaves.com to https://captain.whitecaves.com', () => {
    for (const hostname of ['app.whitecaves.com', 'whitecaves.com']) {
      vi.clearAllMocks();
      Object.defineProperty(window, 'location', {
        value: {
          hostname,
          origin: `https://${hostname}`,
          search: '',
          href: `https://${hostname}/`,
          replace: vi.fn(),
        },
        writable: true,
      });

      mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
        const fakeState = {
          user: {
            currentUser: { id: 'jerry-1', role: 'CAPTAIN', roles: ['CAPTAIN', 'HUNTER'] },
            isLoading: false,
          },
        };
        return selector(fakeState);
      });

      renderHook(() => useSubdomainIngress());
      expect(window.location.replace).toHaveBeenCalledWith(
        expect.stringContaining('https://captain.whitecaves.com/#wc_sso=')
      );
    }
  });

  it('does not redirect CAPTAIN user when already on captain.whitecaves.com (prevents redirect loops)', () => {
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'captain.whitecaves.com',
        origin: 'https://captain.whitecaves.com',
        search: '',
        href: 'https://captain.whitecaves.com/',
        replace: vi.fn(),
      },
      writable: true,
    });

    mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
      const fakeState = {
        user: {
          currentUser: { id: 'jerry-1', role: 'CAPTAIN', roles: ['CAPTAIN'] },
          isLoading: false,
        },
      };
      return selector(fakeState);
    });

    renderHook(() => useSubdomainIngress());
    expect(window.location.replace).not.toHaveBeenCalled();
  });

  it('keeps Executive/Admin roles on app.whitecaves.com without redirecting', () => {
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'app.whitecaves.com',
        origin: 'https://app.whitecaves.com',
        search: '',
        href: 'https://app.whitecaves.com/',
        replace: vi.fn(),
      },
      writable: true,
    });

    mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
      const fakeState = {
        user: {
          currentUser: { id: 'exec-1', role: 'ADMIN', roles: ['ADMIN'] },
          isLoading: false,
        },
      };
      return selector(fakeState);
    });

    renderHook(() => useSubdomainIngress());
    expect(window.location.replace).not.toHaveBeenCalled();
  });

  it('hydrates session from #wc_sso= hash on captain.whitecaves.com without redirecting back to auth', () => {
    const handoffUrl = buildSsoHandoffUrl('https://captain.whitecaves.com/', 'tok-jerry-sso', {
      id: 'jerry-1',
      role: 'CAPTAIN',
      roles: ['CAPTAIN'],
    });
    const hash = new URL(handoffUrl).hash;
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});

    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'captain.whitecaves.com',
        origin: 'https://captain.whitecaves.com',
        pathname: '/',
        search: '',
        hash,
        href: handoffUrl,
        replace: vi.fn(),
      },
      writable: true,
    });

    mockUseAppSelector.mockImplementation((selector: (s: unknown) => unknown) => {
      const fakeState = { user: { currentUser: null, isLoading: false } };
      return selector(fakeState);
    });

    renderHook(() => useSubdomainIngress());
    expect(window.location.replace).not.toHaveBeenCalled();
    expect(replaceStateSpy).toHaveBeenCalledWith(null, '', '/');
    replaceStateSpy.mockRestore();
  });
});
