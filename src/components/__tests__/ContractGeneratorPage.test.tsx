import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import ContractGeneratorPage from '../ContractGeneratorPage';
import { authFetch } from '../../utils/authFetch';

let mockedOfferId: string | undefined = 'offer-123';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ offerId: mockedOfferId }),
    useNavigate: () => vi.fn(),
  };
});

vi.mock('../../utils/authFetch', () => ({
  authFetch: vi.fn(),
}));

const mockedAuthFetch = vi.mocked(authFetch);

const renderPage = () =>
  render(
    <BrowserRouter>
      <ContractGeneratorPage />
    </BrowserRouter>
  );

describe('ContractGeneratorPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedOfferId = 'offer-123';
  });

  it('shows skeleton loader while fetching offer and never calls window.alert()', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    mockedAuthFetch.mockImplementation(() => new Promise(() => {}) as ReturnType<typeof authFetch>);

    renderPage();

    expect(screen.getByRole('status', { name: /Loading verified offer details/i })).toBeTruthy();
    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('renders verified offer parameters and compiles Form F across workflow steps', async () => {
    mockedAuthFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 'offer-123',
            offerAmount: 4250000,
            propertyTitle: 'Marina Gate Penthouse',
            propertyAddress: 'Dubai Marina',
            buyerName: 'Tariq Al Mansoor',
            sellerName: 'Layla Properties LLC',
          },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 'contract-99',
            contractNumber: 'WC-FORMF-99',
            templateType: 'DLD_FORM_F',
            offerId: 'offer-123',
            status: 'COMPILED',
            htmlContent: 'Clause 1: Official DLD Sale Agreement',
          },
        }),
      } as Response);

    renderPage();

    expect(await screen.findByText('AED 4,250,000')).toBeTruthy();
    expect(screen.getByText('Marina Gate Penthouse')).toBeTruthy();
    expect(screen.getByText('Tariq Al Mansoor')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Generate Official DLD Contract Form F/i }));

    expect(await screen.findByText(/WC-FORMF-99/)).toBeTruthy();
    expect(screen.getByText('Clause 1: Official DLD Sale Agreement')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Customize Special Addenda/i }));
    const conditionsInput = await screen.findByLabelText(/Special Conditions/i);
    fireEvent.change(conditionsInput, { target: { value: 'Subject to developer NOC' } });

    fireEvent.click(screen.getByRole('button', { name: /Continue to Signature Readiness/i }));
    expect(await screen.findByText(/Form F Signature Packet Ready/i)).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('displays AlertBanner with retry action when offer loading fails', async () => {
    mockedAuthFetch
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 'offer-123',
            offerAmount: 1800000,
            propertyTitle: 'Downtown Residence',
          },
        }),
      } as Response);

    renderPage();

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Unable to load offer');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(screen.getByText('AED 1,800,000')).toBeTruthy();
    });
  });

  it('renders truthful empty state when no offerId is present', async () => {
    mockedOfferId = undefined;

    renderPage();

    expect(await screen.findByText('No active offer selected')).toBeTruthy();
    expect(mockedAuthFetch).not.toHaveBeenCalled();
  });
});
