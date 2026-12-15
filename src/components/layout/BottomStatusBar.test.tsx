import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BottomStatusBar } from './BottomStatusBar';
import { sanitizeStatusLogMessage } from './bottomStatusBar.fp';

describe('BottomStatusBar (AEG-043-P)', () => {
  it('masks sensitive property and owner contact fields in status logs', () => {
    const raw =
      'Lead updated dewaPremiseNo=12345678 municipalityNo=998877 doorNumber=42 ownerPhone=+971501234567 owner@example.com';
    const sanitized = sanitizeStatusLogMessage(raw);
    expect(sanitized).not.toContain('12345678');
    expect(sanitized).not.toContain('998877');
    expect(sanitized).not.toContain('42');
    expect(sanitized).not.toContain('+971501234567');
    expect(sanitized).not.toContain('owner@example.com');
    expect(sanitized).toContain('[MASKED]');
    expect(sanitized).toContain('[MASKED_EMAIL]');
  });

  it('renders pinned bottom status bar with RTL support', () => {
    render(<BottomStatusBar dir="rtl" roleLabel="ACTING_CAPTAIN" />);
    const bar = screen.getByTestId('bottom-status-bar');
    expect(bar).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('ACTING_CAPTAIN')).toBeInTheDocument();
  });
});
