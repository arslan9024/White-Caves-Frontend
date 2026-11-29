import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { CoBrokeView } from './CoBrokeView';

describe('CoBrokeView Component', () => {
  it('renders title, stats, filter pills, and agent D2 demo threads', () => {
    render(<CoBrokeView isDark={true} />);

    expect(screen.getByTestId('linda-cobroke-view')).toBeInTheDocument();
    expect(
      screen.getByText(/DAMAC Hills 2 A2A Co-Broking & Agent D2 Network/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Sync "agent D2" Google Contacts/i)).toBeInTheDocument();

    // Check thread card content
    expect(screen.getByText(/Hamza agent D2/i)).toBeInTheDocument();
    expect(screen.getByText(/Apex Premier Realty/i)).toBeInTheDocument();
    expect(screen.getByText(/Case 1: Lease • Asking • Tenant/i)).toBeInTheDocument();

    // Check RERA Form I button
    const formIBtns = screen.getAllByRole('button', { name: /RERA Form I|Form I Sent/i });
    expect(formIBtns.length).toBeGreaterThan(0);
  });

  it('filters threads by deal type', () => {
    render(<CoBrokeView isDark={true} />);

    const leasingPill = screen.getByRole('button', { name: 'LEASING' });
    fireEvent.click(leasingPill);

    expect(screen.getByText(/Hamza agent D2/i)).toBeInTheDocument();
    expect(screen.queryByText(/Tariq Agent D2/i)).not.toBeInTheDocument();
  });
});
