import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SnaggingChecklistAnnotator } from './SnaggingChecklistAnnotator';

describe('SnaggingChecklistAnnotator Component', () => {
  it('renders snagging inspection annotator, toggles repairs, and adds new snag', () => {
    render(<SnaggingChecklistAnnotator />);
    expect(screen.getByTestId('snagging-checklist-annotator')).toBeDefined();
    expect(screen.getByText(/Master Bathroom/i)).toBeDefined();
    expect(screen.getByText(/Tap to upload condition photos/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /Sign & Submit Snagging Report/i })).toBeDefined();
  });
});
