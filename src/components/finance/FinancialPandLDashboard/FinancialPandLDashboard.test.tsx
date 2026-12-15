import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { FinancialPandLDashboard } from './FinancialPandLDashboard';

describe('FinancialPandLDashboard Component', () => {
  it('renders P&L financial dashboard with budget-vs-actual variance and net profit', () => {
    render(<FinancialPandLDashboard />);
    expect(screen.getByTestId('financial-pandl-dashboard')).toBeDefined();
    expect(screen.getByText(/P&L Dashboard — Budget vs Actual/i)).toBeDefined();
    expect(screen.getByText(/YTD Revenue/i)).toBeDefined();
  });
});
