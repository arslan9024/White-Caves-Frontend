import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LeadRoutingRuleEngine } from '../LeadRoutingRuleEngine';

describe('LeadRoutingRuleEngine MAN Rule Badges', () => {
  it('renders Money, Authority, Need badges and SLA gate for routing rules', () => {
    render(<LeadRoutingRuleEngine />);

    const hnwBadges = screen.getByTestId('man-badges-hnw');
    expect(hnwBadges.textContent).toContain('Money: Pass');
    expect(hnwBadges.textContent).toContain('Authority: Pass');
    expect(hnwBadges.textContent).toContain('Need: Pass');
    expect(hnwBadges.textContent).toContain('3/3 · SQL_PRIORITY_DISPATCH');

    const offPlanBadges = screen.getByTestId('man-badges-offplan');
    expect(offPlanBadges.textContent).toContain('3/3 · SQL_PRIORITY_DISPATCH');
  });
});
