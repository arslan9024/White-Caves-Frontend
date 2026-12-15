import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { PdcMicrScanner } from './PdcMicrScanner';

describe('PdcMicrScanner Component', () => {
  it('renders PDC cheque vault and MICR OCR scanner upload area', () => {
    render(<PdcMicrScanner />);
    expect(screen.getByTestId('pdc-micr-scanner')).toBeDefined();
    expect(screen.getByText(/PDC MICR Scanner/i)).toBeDefined();
    expect(screen.getByText(/^OCR \+ MICR$/i)).toBeDefined();
    expect(screen.getByText(/Emirates NBD/i)).toBeDefined();
    expect(screen.getByText(/Cheque #002841/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /Scan Cheque \(OCR \+ MICR\)/i })).toBeDefined();
  });
});
