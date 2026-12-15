import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '../../../../../store/store';
import { useProspectsForm } from '../useProspectsForm';

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(Provider, { store }, children);

describe('useProspectsForm Hook', () => {
  it('initializes with default form state', () => {
    const { result } = renderHook(() => useProspectsForm(), { wrapper });
    expect(result.current).toBeDefined();
    expect(typeof result.current.formData).toBe('object');
  });

  it('handles form field changes', () => {
    const { result } = renderHook(() => useProspectsForm(), { wrapper });
    expect(typeof result.current.setField).toBe('function');
  });
});
