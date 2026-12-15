import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../__tests__/utils/test-helpers';
import { CaptainHeaderKpis } from '../CaptainHeaderKpis';

describe('CaptainHeaderKpis', () => {
  it('renders ACTING_CAPTAIN badge, split, warm lead KPIs, and squad progress', () => {
    renderWithProviders(
      <CaptainHeaderKpis
        captain={{
          id: 'jerry-1',
          name: 'Mr. Jerry',
          email: 'jerry@whitecaves.ae',
          whatsappContact: '+971500000001',
          role: 'ACTING_CAPTAIN',
          bio: 'DH2 Captain',
          activeClusters: ['Vardon'],
          dualRoleTitles: ['Leasing Agent'],
          escalationSupervisors: {
            leasing: { name: 'Daisy', code: 'SUP-LS', amgrCode: 'AMGR-LS' },
            sales: { name: 'Sales Supervisor', code: 'SUP-SL', amgrCode: 'AMGR-SL' },
          },
        }}
        progress={{
          isSquadCaptainEligible: false,
          squadCount: 1,
          minSquadSize: 3,
          maxSquadSize: 9,
          squadProgressPct: 33,
          monthlyCommissionAed: 5000,
          monthlyTargetAed: 10000,
          annualTargetAed: 120000,
          commissionProgressPct: 50,
          currentSplit: 0.5,
          targetSplit: 0.7,
        }}
        kpis={{ monthlyWarmLeads: 4, annualWarmLeads: 19 }}
      />
    );

    expect(screen.getByText('ACTING_CAPTAIN')).toBeInTheDocument();
    expect(screen.getByText(/Split: 50\/50 \(Target: 70\/30\)/i)).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('19')).toBeInTheDocument();
    expect(screen.getByText(/1 \/ 3 Hunters/i)).toBeInTheDocument();
  });
});
