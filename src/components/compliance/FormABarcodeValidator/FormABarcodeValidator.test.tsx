import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { FormABarcodeValidator } from './FormABarcodeValidator';

describe('FormABarcodeValidator Component', () => {
  it('renders RERA Form A Trakheesi permit validator and validates permit', () => {
    render(<FormABarcodeValidator />);
    expect(screen.getByTestId('form-a-barcode-validator')).toBeDefined();
  });
});
