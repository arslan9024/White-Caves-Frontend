import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';

vi.mock('../Checkout.css', () => ({}));

import Checkout from '../Checkout';

describe('Checkout Component', () => {
  it('renders checkout component without crashing', () => {
    const { container } = render(<Checkout property={{ title: 'Luxury Villa' }} amount={5000} />);
    expect(container).toBeDefined();
  });
});
