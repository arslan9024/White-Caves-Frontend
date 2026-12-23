import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CaptainFiveKeyUnlockCard } from '../CaptainFiveKeyUnlockCard';
import * as captainApi from '../captain.api';

vi.mock('../captain.api', () => ({
  verifyFiveKeyUnlock: vi.fn(),
  claimCaptainLead: vi.fn(),
  updateCaptainLeadAvailability: vi.fn(),
}));

describe('CaptainFiveKeyUnlockCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('verifies 5 keys, claims lead for Mr. Jerry, and routes Off-Plan sale to Emma Weston', async () => {
    vi.mocked(captainApi.verifyFiveKeyUnlock).mockResolvedValue({
      verified: true,
      payload: {
        propertyId: 'prop-1',
        area: 'Damac Hills 2',
        unitNumber: 'V-101',
        clusterName: 'Amargo',
        clusterNumber: '12',
        occupancyStatus: 'UNKNOWN',
        ownerName: 'Tariq Al Mansoor',
        ownerMobile: '+971501234567',
        dewaPremiseNumber: 'DEWA-101',
        municipalityNumber: 'MUNI-101',
        registrationNumber: 'REG-101',
        xpAwarded: 500,
      },
    });
    vi.mocked(captainApi.claimCaptainLead).mockResolvedValue({
      ok: true,
      status: 'CLAIMED',
      data: { id: 'lead-99', status: 'NEW', assignedTo: 'Mr. Jerry' },
    });
    vi.mocked(captainApi.updateCaptainLeadAvailability).mockResolvedValue({
      ok: true,
      lead: { id: 'lead-99', status: 'AVAILABLE_FOR_SALE', marketSegment: 'OFF_PLAN' },
      routing: { supervisorName: 'Emma Weston', supervisorCode: 'SUP-01-1-01-3' },
    });

    const onWarmLeadConverted = vi.fn();
    render(<CaptainFiveKeyUnlockCard onWarmLeadConverted={onWarmLeadConverted} />);

    fireEvent.change(screen.getByPlaceholderText('DEWA Premise No'), {
      target: { value: 'DEWA-101' },
    });
    fireEvent.change(screen.getByPlaceholderText('Unit Number'), { target: { value: 'V-101' } });
    fireEvent.change(screen.getByPlaceholderText('Cluster Name'), { target: { value: 'Amargo' } });
    fireEvent.change(screen.getByPlaceholderText('Cluster Number'), { target: { value: '12' } });
    fireEvent.change(screen.getByPlaceholderText('Municipality / Registration No'), {
      target: { value: 'MUNI-101' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Verify & Unlock Owner Mobile/i }));

    await waitFor(() => {
      expect(screen.getByText(/Unlocked \(\+500 XP\)/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Claim Lead \(Mr\. Jerry\)/i }));
    await waitFor(() => {
      expect(captainApi.claimCaptainLead).toHaveBeenCalledWith(
        expect.objectContaining({ propertyId: 'prop-1', ownerName: 'Tariq Al Mansoor' })
      );
      expect(screen.getByText(/Lead claimed \(lead-99\) for Mr\. Jerry\./i)).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Available for Sale — Off-Plan \(Emma Weston\)/i })
    );
    await waitFor(() => {
      expect(captainApi.updateCaptainLeadAvailability).toHaveBeenCalledWith(
        'lead-99',
        'AVAILABLE_FOR_SALE',
        'OFF_PLAN'
      );
      expect(screen.getByText(/Routed to Emma Weston/i)).toBeInTheDocument();
      expect(onWarmLeadConverted).toHaveBeenCalled();
    });
  });
});
