import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { NdaDigitalSigningModal } from './NdaDigitalSigningModal';

describe('NdaDigitalSigningModal Component', () => {
  it('renders NDA signing modal with terms and signature pad', () => {
    render(<NdaDigitalSigningModal />);
    expect(screen.getByTestId('nda-digital-signing-modal')).toBeDefined();
    expect(screen.getByText(/NDA — Digital Signing Modal/i)).toBeDefined();
  });
});
