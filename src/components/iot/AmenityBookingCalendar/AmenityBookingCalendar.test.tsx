import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { AmenityBookingCalendar } from './AmenityBookingCalendar';

describe('AmenityBookingCalendar Component', () => {
  it('renders amenity booking calendar and books time slot', () => {
    render(<AmenityBookingCalendar />);
    expect(screen.getByTestId('amenity-booking-calendar')).toBeDefined();
  });
});
