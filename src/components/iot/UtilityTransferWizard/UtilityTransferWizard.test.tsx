import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { UtilityTransferWizard } from './UtilityTransferWizard';

describe('UtilityTransferWizard Component', () => {
  it('renders utility transfer wizard and step 1 DEWA / Empower fields', () => {
    render(<UtilityTransferWizard />);
    expect(screen.getByTestId('utility-transfer-wizard')).toBeDefined();
    expect(screen.getByText(/DEWA Account Transfer/i)).toBeDefined();
  });
});
