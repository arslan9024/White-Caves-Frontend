import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

vi.mock('react-datepicker', () => ({
  default: (props: Record<string, unknown>) => <input data-testid="date-picker" {...props} />,
}));
vi.mock('react-datepicker/dist/react-datepicker.css', () => ({}));
vi.mock('../AppointmentScheduler.css', () => ({}));

import AppointmentScheduler from '../AppointmentScheduler';

describe('AppointmentScheduler Component', () => {
  it('renders schedule viewing header by default', () => {
    render(<AppointmentScheduler propertyId="prop-123" agentId="agent-456" />);
    expect(screen.getByText('Schedule Viewing')).toBeDefined();
  });
});
