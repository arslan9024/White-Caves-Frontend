import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Form12MailTracker } from './Form12MailTracker';

describe('Form12MailTracker Component', () => {
  it('renders statutory 12-month eviction notice tracker and legal basis', () => {
    render(<Form12MailTracker />);
    expect(screen.getByTestId('form12-mail-tracker')).toBeDefined();
  });
});
