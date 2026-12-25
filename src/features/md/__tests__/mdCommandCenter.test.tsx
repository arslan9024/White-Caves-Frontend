import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  DEFAULT_HUB_FLOORS,
  IsometricHubTower,
} from '../components/IsometricHubTower';
import { SanctumMeshMatrix } from '../components/SanctumMeshMatrix';
import { MdPrivacyToggleBanner } from '../components/MdPrivacyToggleBanner';

describe('MD Command Center Components (Light & Dark)', () => {
  it.each(['light', 'dark'])('renders IsometricHubTower and handles floor selection in %s theme', theme => {
    const onSelectFloor = vi.fn();
    render(
      <div className={theme === 'dark' ? 'dark' : ''}>
        <IsometricHubTower
          floors={DEFAULT_HUB_FLOORS}
          selectedFloor={13}
          onSelectFloor={onSelectFloor}
        />
      </div>
    );

    expect(screen.getByText('MD Sovereign Office')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Sales & Leasing'));
    expect(onSelectFloor).toHaveBeenCalledWith(6);
  });

  it.each(['light', 'dark'])('renders SanctumMeshMatrix with active pulses in %s theme', theme => {
    render(
      <div className={theme === 'dark' ? 'dark' : ''}>
        <SanctumMeshMatrix activeNodeIds={['node-1', 'node-5']} />
      </div>
    );

    expect(screen.getByText(/Sovereign Mesh Matrix/i)).toBeInTheDocument();
    expect(screen.getByText('2 active pulses')).toBeInTheDocument();
  });

  it.each(['light', 'dark'])('renders MdPrivacyToggleBanner masked and unmasked states in %s theme', theme => {
    const onRequestUnmask = vi.fn();
    const onRelock = vi.fn();
    const { rerender } = render(
      <div className={theme === 'dark' ? 'dark' : ''}>
        <MdPrivacyToggleBanner
          masked={true}
          expiresAt={null}
          scope="HUB"
          onRequestUnmask={onRequestUnmask}
          onRelock={onRelock}
        />
      </div>
    );

    expect(screen.getByText(/MASKED \(AEG-043-P\)/i)).toBeInTheDocument();

    rerender(
      <div className={theme === 'dark' ? 'dark' : ''}>
        <MdPrivacyToggleBanner
          masked={false}
          expiresAt={Date.now() + 60_000}
          scope="HUB"
          onRequestUnmask={onRequestUnmask}
          onRelock={onRelock}
        />
      </div>
    );

    expect(screen.getByText(/UNMASKED \(MD AUDIT ACTIVE/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Re-lock AEG-043-P'));
    expect(onRelock).toHaveBeenCalled();
  });
});
