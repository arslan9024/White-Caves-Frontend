import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SocialLeadNurturePanel, type SocialNurtureItem } from './SocialLeadNurturePanel';

describe('SocialLeadNurturePanel', () => {
  it('renders active social nurture conversations and triggers 1-click handoff', () => {
    const onHandoff = vi.fn();
    const sessions: SocialNurtureItem[] = [
      {
        sessionId: 'sess_1',
        prospectName: 'Layla Hassan',
        utmCampaign: 'ig_reel_dh2_virdis',
        clusterName: 'Virdis, DAMAC Hills 2',
        stage: 'STAGE_2_BUDGET_FINANCE',
        qualificationScore: 70,
      },
    ];

    render(<SocialLeadNurturePanel sessions={sessions} onHandoff={onHandoff} />);

    expect(screen.getByText('Layla Hassan')).toBeTruthy();
    expect(screen.getByText('ig_reel_dh2_virdis')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /1-Click Handoff/i }));
    expect(onHandoff).toHaveBeenCalledWith('sess_1');
  });
});
