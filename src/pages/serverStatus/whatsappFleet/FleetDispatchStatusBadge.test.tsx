// src/pages/serverStatus/whatsappFleet/FleetDispatchStatusBadge.test.tsx
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FleetDispatchStatusBadge } from './FleetDispatchStatusBadge';

describe('FleetDispatchStatusBadge', () => {
  it('renders a clickable button for NEEDS_PAIRING when onNeedsPairingClick is provided', () => {
    const onNeedsPairingClick = vi.fn();
    render(
      <FleetDispatchStatusBadge
        status="NEEDS_PAIRING"
        simIdOrPhone="session-sim-0"
        onNeedsPairingClick={onNeedsPairingClick}
      />
    );

    const badge = screen.getByTestId('fleet-dispatch-badge');
    expect(badge.tagName).toBe('BUTTON');
    fireEvent.click(badge);
    expect(onNeedsPairingClick).toHaveBeenCalledTimes(1);
  });

  it('renders a non-clickable span for NEEDS_PAIRING when onNeedsPairingClick is omitted', () => {
    render(<FleetDispatchStatusBadge status="NEEDS_PAIRING" simIdOrPhone="session-sim-0" />);

    const badge = screen.getByTestId('fleet-dispatch-badge');
    expect(badge.tagName).toBe('SPAN');
  });

  it('renders a non-clickable span for READY even if onNeedsPairingClick is provided', () => {
    const onNeedsPairingClick = vi.fn();
    render(
      <FleetDispatchStatusBadge
        status="READY"
        simIdOrPhone="session-sim-1"
        onNeedsPairingClick={onNeedsPairingClick}
      />
    );

    const badge = screen.getByTestId('fleet-dispatch-badge');
    expect(badge.tagName).toBe('SPAN');
    fireEvent.click(badge);
    expect(onNeedsPairingClick).not.toHaveBeenCalled();
  });
});
