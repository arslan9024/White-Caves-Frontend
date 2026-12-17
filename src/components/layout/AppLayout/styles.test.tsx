import { describe, it, expect } from 'vitest';
import * as Styles from './styles';

describe('AppLayout styles', () => {
  it('exports styled components cleanly', () => {
    expect(Object.keys(Styles).length).toBeGreaterThan(0);
  });
});
