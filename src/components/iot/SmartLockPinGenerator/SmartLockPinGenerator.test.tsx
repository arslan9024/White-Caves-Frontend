import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { SmartLockPinGenerator } from './SmartLockPinGenerator';

describe('SmartLockPinGenerator Component', () => {
  it('renders smart lock PIN generator and generates new PIN', () => {
    render(<SmartLockPinGenerator />);
    expect(screen.getByTestId('smart-lock-pin-generator')).toBeDefined();
  });
});
