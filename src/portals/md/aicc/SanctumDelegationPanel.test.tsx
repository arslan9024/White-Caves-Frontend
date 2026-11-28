import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SanctumDelegationPanel } from './SanctumDelegationPanel';

describe('SanctumDelegationPanel latency formatting', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders 0.0ms instead of NaNms or Infinityms for non-finite avgLatencyMs values', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            ok: true,
            telemetry: {
              'DEPT-NANSTR': { tasksExecuted: 3, avgLatencyMs: 'NaN' },
              'DEPT-NULL': { tasksExecuted: 2, avgLatencyMs: null },
              'DEPT-UNDEF': { tasksExecuted: 1 },
              'DEPT-OK': { tasksExecuted: 4, avgLatencyMs: 12.34 },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );

    render(<SanctumDelegationPanel delegations={[]} />);

    await waitFor(() => {
      expect(screen.getByText('DEPT-NANSTR')).toBeTruthy();
    });

    const text = document.body.textContent ?? '';
    expect(text).not.toContain('NaNms');
    expect(text).not.toContain('Infinityms');
    expect(text).toContain('12.3ms');
    expect(text.match(/0\.0ms/g)?.length).toBe(3);
  });
});
