import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CavesFloatingSearch } from './CavesFloatingSearch';

vi.mock('../../mocks/globalPropertyMocks', () => ({
  GLOBAL_PROPERTY_MOCKS: [
    {
      id: 'wc_dh2_001',
      title: '3BR Luxury Townhouse in Vardon',
      community: 'DAMAC Hills 2',
      cluster: 'Vardon',
      priceAed: 1650000,
      beds: 3,
      baths: 3,
      sqft: 1850,
      type: 'Townhouse',
      status: 'Available',
      features: ['Pool', 'Garden'],
    },
  ],
}));

describe('CavesFloatingSearch Component', () => {
  it('renders bottom-left floating search pill trigger button', () => {
    render(<CavesFloatingSearch />);
    expect(screen.getByTestId('caves-floating-search')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open Property Search Modal/i })).toBeInTheDocument();
  });

  it('opens property search overlay modal on trigger click', () => {
    render(<CavesFloatingSearch />);
    const triggerBtn = screen.getByRole('button', { name: /Open Property Search Modal/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByText('White Caves Property Search')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search by community, title, ID/i)).toBeInTheDocument();
  });

  it('filters seeded properties dynamically when typing in search input', () => {
    render(<CavesFloatingSearch />);
    fireEvent.click(screen.getByRole('button', { name: /Open Property Search Modal/i }));

    const searchInput = screen.getByPlaceholderText(/Search by community, title, ID/i);
    fireEvent.change(searchInput, { target: { value: 'Vardon' } });

    expect(screen.getAllByText(/Vardon/i).length).toBeGreaterThan(0);
  });
});
