import { describe, it, expect } from 'vitest';
import { formatCrossFleetBadge, formatOutreachStepBadge } from './ninaStageUi.fp';

describe('ninaStageUi.fp', () => {
  it('formats outreach step badges and cross-fleet badges', () => {
    expect(formatOutreachStepBadge('AWAITING_CLIENT_REPLY')).toEqual({
      label: 'Gated: Awaiting Reply',
      gated: true,
    });
    expect(formatCrossFleetBadge('NEVER_CONTACTED', 0)).toEqual({
      label: 'New Contact',
      tone: 'new',
    });
    expect(formatCrossFleetBadge('PREVIOUSLY_CONTACTED', 2)).toEqual({
      label: 'Returning (2 SIMs)',
      tone: 'returning',
    });
  });
});
