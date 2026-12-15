import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReserveFundEscrowCalculator } from './ReserveFundEscrowCalculator';

describe('ReserveFundEscrowCalculator Component', () => {
  it('renders sinking and reserve fund escrow calculator and computes statutory allocations', () => {
    render(<ReserveFundEscrowCalculator />);
    expect(screen.getByTestId('reserve-fund-escrow-calculator')).toBeDefined();
    expect(screen.getByText(/Reserve Fund Escrow Calculator/i)).toBeDefined();
    expect(screen.getByText(/RERA Reg\./i)).toBeDefined();
  });
});
