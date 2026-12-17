import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import UniversalComponents from '../UniversalComponents';

const mockDispatch = vi.fn();
vi.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
}));

describe('UniversalComponents', () => {
  beforeEach(() => {
    mockDispatch.mockClear();
  });

  it('renders null to keep the global dashboard clean', () => {
    const { container } = render(<UniversalComponents />);
    expect(container.firstChild).toBeNull();
  });

  it('dispatches setOnlineStatus on mount and responds to online/offline events', () => {
    render(<UniversalComponents />);
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: expect.stringContaining('setOnlineStatus') })
    );

    mockDispatch.mockClear();
    fireEvent(window, new Event('offline'));
    expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({ payload: false }));

    fireEvent(window, new Event('online'));
    expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({ payload: true }));
  });
});
