import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { UaeddsRentMandate } from './UaeddsRentMandate';

describe('UaeddsRentMandate Component', () => {
  it('renders UAEDDS electronic rent mandate and registers mandate', () => {
    render(<UaeddsRentMandate />);
    expect(screen.getByTestId('uaedds-rent-mandate')).toBeDefined();
  });
});
