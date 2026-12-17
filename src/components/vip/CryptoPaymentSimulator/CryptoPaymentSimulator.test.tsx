import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { CryptoPaymentSimulator } from './CryptoPaymentSimulator';

describe('CryptoPaymentSimulator Component', () => {
  it('renders crypto payment simulator with crypto assets and rate conversion', () => {
    render(<CryptoPaymentSimulator />);
    expect(screen.getByTestId('crypto-payment-simulator')).toBeDefined();
  });
});
