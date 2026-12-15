import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../__tests__/utils/test-helpers';
import { CaptainWorkspacePage } from '../CaptainWorkspacePage';

const mockDashboard = {
  captain: {
    id: 'jerry-1',
    name: 'Mr. Jerry',
    email: 'jerry@whitecaves.ae',
    whatsappContact: '+971500000001',
    role: 'ACTING_CAPTAIN',
    bio: 'DH2 Captain',
    activeClusters: ['Vardon', 'Amazonia'],
    dualRoleTitles: ['Leasing Agent', 'Sales Agent', 'Acting Team Leader'],
    escalationSupervisors: {
      leasing: { name: 'Daisy', code: 'SUP-LS', amgrCode: 'AMGR-LS' },
      sales: { name: 'Sales Supervisor', code: 'SUP-SL', amgrCode: 'AMGR-SL' },
    },
  },
  progress: {
    isSquadCaptainEligible: false,
    squadCount: 0,
    minSquadSize: 3,
    maxSquadSize: 9,
    squadProgressPct: 0,
    monthlyCommissionAed: 0,
    monthlyTargetAed: 10000,
    annualTargetAed: 120000,
    commissionProgressPct: 0,
    currentSplit: 0.5,
    targetSplit: 0.7,
  },
  kpis: {
    monthlyWarmLeads: 2,
    annualWarmLeads: 14,
  },
  tasks: [
    {
      id: 'lead-1',
      name: 'Vardon Villa 104',
      status: 'ICE_COLD',
      community: 'DAMAC_HILLS_2',
      dealType: 'lease',
      updatedAt: new Date().toISOString(),
    },
  ],
};

describe('CaptainWorkspacePage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockDashboard,
      })
    );
  });

  it('renders ACTING_CAPTAIN KPIs, tasks, 5-key unlocker, and profile', async () => {
    renderWithProviders(<CaptainWorkspacePage />);

    await waitFor(() => {
      expect(screen.getByText(/Mr\. Jerry — Captain Workspace/i)).toBeInTheDocument();
    });

    expect(screen.getByText('ACTING_CAPTAIN')).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 3 Hunters/i)).toBeInTheDocument();
    expect(screen.getByText(/5-Key Inventory Unlocker/i)).toBeInTheDocument();
    expect(screen.getByText('Vardon Villa 104')).toBeInTheDocument();
  });
});
