import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import CreateTenancyAgreement from '../CreateTenancyAgreement';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('../CreateTenancyAgreement.css', () => ({}));
vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', setLanguage: vi.fn(), isRTL: false, t: (k: string) => k }),
}));

const mockStore = configureStore({
  reducer: {
    user: () => ({ currentUser: { id: 'user-1', name: 'John Doe', roles: ['EMPLOYEE'] } }),
  },
});

describe('CreateTenancyAgreement Component', () => {
  it('renders create tenancy agreement component', () => {
    render(
      <Provider store={mockStore}>
        <CreateTenancyAgreement />
      </Provider>
    );
    expect(screen.getAllByText('Create Tenancy Agreement')[0]).toBeDefined();
  });
});
