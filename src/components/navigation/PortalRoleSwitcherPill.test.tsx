import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PortalRoleSwitcherPill } from './PortalRoleSwitcherPill';

const mockUseAppSelector = vi.fn();
vi.mock('../../store/store', () => ({
  useAppSelector: (selector: unknown) => mockUseAppSelector(selector),
}));

describe('PortalRoleSwitcherPill', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'tenant.whitecaves.com',
        search: '',
        href: 'https://tenant.whitecaves.com/',
        assign: vi.fn(),
      },
      writable: true,
    });
  });

  it('renders single-role badge when user has 1 role', () => {
    mockUseAppSelector.mockReturnValue({ id: 'u1', role: 'tenant' });
    render(<PortalRoleSwitcherPill />);
    const badge = screen.getByTestId('portal-role-badge');
    expect(badge.textContent).toContain('Tenant');
    expect(screen.queryByTestId('portal-role-switcher')).toBeNull();
  });

  it('renders multi-role switcher dropdown when user has 2+ roles', () => {
    mockUseAppSelector.mockReturnValue({
      id: 'u2',
      role: 'tenant',
      roles: ['tenant', 'landlord'],
    });
    render(<PortalRoleSwitcherPill />);
    const switcher = screen.getByTestId('portal-role-switcher');
    expect(switcher).toBeTruthy();

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('option', { name: 'Tenant' })).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Landlord' })).toBeTruthy();

    fireEvent.click(screen.getByRole('option', { name: 'Landlord' }));
    expect(window.location.assign).toHaveBeenCalledWith('https://landlord.whitecaves.com');
  });
});
