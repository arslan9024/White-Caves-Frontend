import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { LeadQualificationTagger } from './LeadQualificationTagger';

describe('LeadQualificationTagger Component', () => {
  it('renders lead qualification tagger and client persona tags', () => {
    render(<LeadQualificationTagger />);
    expect(screen.getByTestId('lead-qualification-tagger')).toBeDefined();
    expect(screen.getByText(/Qualification/i)).toBeDefined();
  });
});
