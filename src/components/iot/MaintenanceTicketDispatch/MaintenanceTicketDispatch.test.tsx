import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MaintenanceTicketDispatch } from './MaintenanceTicketDispatch';

describe('MaintenanceTicketDispatch Component', () => {
  it('renders maintenance ticket dispatch cockpit and dispatches contractor', () => {
    render(<MaintenanceTicketDispatch />);
    expect(screen.getByTestId('maintenance-ticket-dispatch')).toBeDefined();
    expect(screen.getByText(/Maintenance Ticket Dispatch/i)).toBeDefined();
    expect(screen.getByText(/Tower A Common/i)).toBeDefined();
    expect(screen.getByText(/Tower B Lobby/i)).toBeDefined();

    const dispatchBtns = screen.getAllByRole('button', { name: /Dispatch Contractor/i });
    fireEvent.click(dispatchBtns[0]);
    expect(screen.getAllByText(/✓ Assigned/i).length).toBeGreaterThanOrEqual(3);
  });
});
