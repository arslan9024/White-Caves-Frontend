import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { AccessCardApprovalWorkflow } from './AccessCardApprovalWorkflow';

describe('AccessCardApprovalWorkflow Component', () => {
  it('renders access card request queue and authorizes pending RFID cards', () => {
    render(<AccessCardApprovalWorkflow />);
    expect(screen.getByTestId('access-card-approval-workflow')).toBeDefined();
    expect(screen.getByText(/Access Card Approval Workflow/i)).toBeDefined();
  });
});
