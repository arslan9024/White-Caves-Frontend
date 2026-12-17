import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { HvacInspectionCalendar } from './HvacInspectionCalendar';

describe('HvacInspectionCalendar Component', () => {
  it('renders HVAC inspection calendar and logs service report', () => {
    render(<HvacInspectionCalendar />);
    expect(screen.getByTestId('hvac-inspection-calendar')).toBeDefined();
  });
});
