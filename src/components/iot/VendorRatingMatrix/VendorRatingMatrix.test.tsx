import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { VendorRatingMatrix } from './VendorRatingMatrix';

describe('VendorRatingMatrix Component', () => {
  it('renders vendor rating matrix and procurement audit KPIs', () => {
    render(<VendorRatingMatrix />);
    expect(screen.getByTestId('vendor-rating-matrix')).toBeDefined();
    expect(screen.getByText(/Vendor Rating Matrix/i)).toBeDefined();
    expect(screen.getByText(/Facilities/i)).toBeDefined();
    expect(screen.getByText(/Ahmed Plumbing LLC/i)).toBeDefined();
    expect(screen.getByText(/CoolAir HVAC Services/i)).toBeDefined();
  });
});
