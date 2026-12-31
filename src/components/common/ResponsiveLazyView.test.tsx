import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ResponsiveLazyView } from './ResponsiveLazyView';

describe('ResponsiveLazyView', () => {
  it('loads mobile chunk when viewport is below breakpoint', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    );

    const desktopLoader = vi.fn(async () => ({
      default: () => <div>Desktop View</div>,
    }));
    const mobileLoader = vi.fn(async () => ({
      default: () => <div>Mobile View</div>,
    }));

    render(
      <ResponsiveLazyView
        desktopLoader={desktopLoader}
        mobileLoader={mobileLoader}
        fallback={<div>Loading...</div>}
      />
    );

    await waitFor(() => expect(screen.getByText('Mobile View')).toBeTruthy());
    expect(mobileLoader).toHaveBeenCalledTimes(1);
    expect(desktopLoader).not.toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  it('loads desktop chunk when viewport is at or above breakpoint', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    );

    const desktopLoader = vi.fn(async () => ({
      default: () => <div>Desktop View</div>,
    }));
    const mobileLoader = vi.fn(async () => ({
      default: () => <div>Mobile View</div>,
    }));

    render(
      <ResponsiveLazyView
        desktopLoader={desktopLoader}
        mobileLoader={mobileLoader}
        fallback={<div>Loading...</div>}
      />
    );

    await waitFor(() => expect(screen.getByText('Desktop View')).toBeTruthy());
    expect(desktopLoader).toHaveBeenCalledTimes(1);
    expect(mobileLoader).not.toHaveBeenCalled();

    vi.unstubAllGlobals();
  });
});
