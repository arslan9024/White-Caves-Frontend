import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FleetRecoveryErrorBanner } from '../FleetRecoveryErrorBanner';

describe('FleetRecoveryErrorBanner', () => {
  it('renders AEG-043-P masked phone and dispatches retry with sessionId', () => {
    const onRetry = vi.fn();
    const onDismiss = vi.fn();

    render(
      <FleetRecoveryErrorBanner
        error={{
          sessionId: 'session-master',
          maskedPhone: '***0056',
          errorCode: 'BROWSER_LAUNCH_FAILED',
          message: 'Browser launch failed for ***0056',
          timestamp: '2026-12-17T06:00:00.000Z',
        }}
        onRetry={onRetry}
        onDismiss={onDismiss}
      />
    );

    expect(screen.getByText(/Fleet Recovery Error \(\*\*\*0056\)/)).toBeInTheDocument();
    expect(screen.getByText(/BROWSER_LAUNCH_FAILED/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry Recovery/i }));
    expect(onRetry).toHaveBeenCalledWith('session-master');

    fireEvent.click(screen.getByRole('button', { name: /Dismiss recovery error/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when error is null', () => {
    const { container } = render(
      <FleetRecoveryErrorBanner error={null} onRetry={vi.fn()} onDismiss={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });
});
