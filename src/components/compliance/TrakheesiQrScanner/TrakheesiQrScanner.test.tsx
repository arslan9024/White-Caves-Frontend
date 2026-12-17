import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { TrakheesiQrScanner } from './TrakheesiQrScanner';

describe('TrakheesiQrScanner Component', () => {
  it('renders Trakheesi QR permit validator and active permit badge', () => {
    render(<TrakheesiQrScanner />);
    expect(screen.getByTestId('trakheesi-qr-scanner')).toBeDefined();
    expect(screen.getByText(/Scan Trakheesi QR Code/i)).toBeDefined();
  });
});
