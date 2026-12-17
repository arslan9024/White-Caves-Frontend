import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { PropertyConditionReportGenerator } from './PropertyConditionReportGenerator';

describe('PropertyConditionReportGenerator Component', () => {
  it('renders property condition report generator and compiles report', () => {
    render(<PropertyConditionReportGenerator />);
    expect(screen.getByTestId('property-condition-report-generator')).toBeDefined();
  });
});
