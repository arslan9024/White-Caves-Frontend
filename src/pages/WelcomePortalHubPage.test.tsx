// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WelcomePortalHubPage from './WelcomePortalHubPage';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../store/store', () => ({
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({
      user: { isLoading: false, user: null },
    }),
}));

vi.mock('../store/selectors/sessionSelectors', () => ({
  selectSessionUser: (state: { user?: { user?: unknown } }) => state.user?.user ?? null,
}));

describe('WelcomePortalHubPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders all 5 portal entry cards with valid auth.whitecaves.com redirect URLs', () => {
    render(
      <MemoryRouter>
        <WelcomePortalHubPage />
      </MemoryRouter>
    );

    const tenantCard = screen.getByTestId('portal-card-tenant') as HTMLAnchorElement;
    const landlordCard = screen.getByTestId('portal-card-landlord') as HTMLAnchorElement;
    const buyerCard = screen.getByTestId('portal-card-buyer') as HTMLAnchorElement;
    const sellerCard = screen.getByTestId('portal-card-seller') as HTMLAnchorElement;
    const staffCard = screen.getByTestId('portal-card-staff') as HTMLAnchorElement;

    expect(tenantCard.href).toContain('https://auth.whitecaves.com/?redirect=');
    expect(tenantCard.href).toContain(encodeURIComponent('https://tenant.whitecaves.com'));
    expect(landlordCard.href).toContain(encodeURIComponent('https://landlord.whitecaves.com'));
    expect(buyerCard.href).toContain(encodeURIComponent('https://buyer.whitecaves.com'));
    expect(sellerCard.href).toContain(encodeURIComponent('https://seller.whitecaves.com'));
    expect(staffCard.href).toContain(encodeURIComponent('https://app.whitecaves.com'));
  });
});
