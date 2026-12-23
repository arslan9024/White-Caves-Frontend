import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WhiteCavesHqView } from './WhiteCavesHqView';
import { maskSensitiveIdentifier, formatAedCompact } from './hubSelectors.fp';

describe('WhiteCavesHqView & hubSelectors', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
  });

  it('renders all 4 executive sections and switches floors', () => {
    render(<WhiteCavesHqView />);
    expect(screen.getByTestId('hub-executive-header')).toBeInTheDocument();
    expect(screen.getByTestId('floor-elevation-rail')).toBeInTheDocument();
    expect(screen.getByTestId('floor-director-stage')).toBeInTheDocument();
    expect(screen.getByTestId('shared-registry-drawer')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('floor-btn-5'));
    expect(screen.getAllByText(/Clara Vance/).length).toBeGreaterThan(0);
  });

  it('masks sensitive identifiers by default (AEG-043-P)', () => {
    expect(maskSensitiveIdentifier('2094817263', false)).toBe('20******63');
    expect(maskSensitiveIdentifier('2094817263', true)).toBe('2094817263');
    expect(formatAedCompact(4_850_000)).toBe('AED 4.85M');
  });
});
