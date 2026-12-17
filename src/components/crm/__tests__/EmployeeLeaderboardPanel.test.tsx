import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { EmployeeLeaderboardPanel } from '../EmployeeLeaderboardPanel';

describe('EmployeeLeaderboardPanel', () => {
  it('renders leaderboard title and supervisor roster by default', () => {
    render(<EmployeeLeaderboardPanel />);
    expect(screen.getAllByText(/SUPERVISOR/i).length).toBeGreaterThan(0);
  });

  it('renders division manager / supervisor cards', () => {
    render(<EmployeeLeaderboardPanel />);
    expect(screen.getAllByText(/Division Manager \/ Supervisor/i).length).toBeGreaterThan(0);
  });
});
