/**
 * @file src/pages/secondary-sales-agent/OffPlanSalesPanel.test.tsx
 */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OffPlanSalesPanel } from './OffPlanSalesPanel';
import { secondarySalesService } from './secondarySales.service';

vi.mock('./secondarySales.service', () => ({
  secondarySalesService: {
    listOffPlanDeals: vi.fn(),
    transitionOffPlanDeal: vi.fn(),
  },
}));

describe('OffPlanSalesPanel (Claire Sinclair · SUP-OP-06)', () => {
  it('renders header and off-plan deals from /api/off-plan-sales/deals', async () => {
    vi.mocked(secondarySalesService.listOffPlanDeals).mockResolvedValueOnce([
      { id: 'op-1', projectName: 'DAMAC Lagoons', unitNumber: 'V-102', stage: 'SPA_SIGNED' },
    ]);

    render(<OffPlanSalesPanel />);

    expect(
      screen.getByText(/Claire Sinclair · SUP-OP-06 · Floor 6 — Off-Plan Primary Sales/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('offplan-deal-op-1')).toBeInTheDocument();
    });
    expect(screen.getByText(/DAMAC Lagoons/i)).toBeInTheDocument();
  });
});
