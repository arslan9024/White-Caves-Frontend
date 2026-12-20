import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { PrimaryMasterAccountCard } from './PrimaryMasterAccountCard';

describe('PrimaryMasterAccountCard', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders inline pairing drawer with masked SIM, status, and 8-digit pairing code', async () => {
    const payload = {
      success: true,
      data: {
        sims: [
          {
            simId: '971505760056',
            role: 'MASTER',
            status: 'NEEDS_PAIRING',
            pairingCode: '12345678',
            uptimeSeconds: 120,
            lastBackupAgeSeconds: 45,
          },
        ],
      },
    };
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify(payload),
      json: async () => payload,
    });

    render(<PrimaryMasterAccountCard />);

    await waitFor(() => {
      expect(screen.getByTestId('inline-pairing-drawer')).toBeInTheDocument();
    });

    expect(screen.getByText(/Pairing Required \(/)).toBeInTheDocument();
    expect(screen.getByText('12345678')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Copy/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close pairing drawer/i }));
    expect(screen.queryByTestId('inline-pairing-drawer')).not.toBeInTheDocument();
  });

  it('enforces 429 retryAfterSeconds cooldown when Recover Master Now is clicked', async () => {
    const healthPayload = {
      success: true,
      data: {
        sims: [
          {
            simId: '971505760056',
            role: 'MASTER',
            status: 'NEEDS_PAIRING',
          },
        ],
      },
    };
    fetchMock.mockImplementation(async (url: string) => {
      if (String(url).includes('/master/recover')) {
        return {
          ok: false,
          status: 429,
          headers: new Headers({ 'content-type': 'application/json' }),
          text: async () => JSON.stringify({ retryAfterSeconds: 30 }),
          json: async () => ({ retryAfterSeconds: 30 }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify(healthPayload),
        json: async () => healthPayload,
      };
    });

    render(<PrimaryMasterAccountCard />);

    const recoverBtn = await screen.findByRole('button', { name: /Recover Master Now/i });
    fireEvent.click(recoverBtn);

    await waitFor(() => {
      expect(recoverBtn).toBeDisabled();
      expect(recoverBtn).toHaveTextContent(/Cooldown \(\d+s\)/);
      expect(screen.getByText(/Rate limited — cooldown active/i)).toBeInTheDocument();
    });
  });

  it('displays live masterSchedule badge, next transition, and queued inbound pill', async () => {
    const healthPayload = {
      success: true,
      data: {
        sims: [
          {
            simId: '971505760056',
            role: 'MASTER',
            status: 'READY',
            dispatchMode: 'STANDBY_CURFEW',
          },
        ],
        masterSchedule: {
          scheduleState: 'DAY_BREAK',
          isWorkAllowed: false,
          nextTransitionAtGst: '15:00 GST',
          queuedOffHoursInboundCount: 3,
        },
      },
    };
    (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify(healthPayload),
      json: async () => healthPayload,
    });

    render(<PrimaryMasterAccountCard />);

    expect(await screen.findByTestId('master-schedule-badge')).toHaveTextContent('DAY_BREAK');
    expect(screen.getByTestId('master-schedule-next')).toHaveTextContent('Next: 15:00 GST');
    expect(screen.getByTestId('master-schedule-queued')).toHaveTextContent('Queued: 3');
  });
});
