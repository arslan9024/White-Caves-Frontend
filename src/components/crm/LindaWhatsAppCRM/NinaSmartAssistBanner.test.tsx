import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NinaSmartAssistBanner } from './NinaSmartAssistBanner';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';

describe('NinaSmartAssistBanner (AMGR-08-1-01)', () => {
  const sampleConv: LindaConversationItem = {
    id: 'conv-test-1',
    contactName: 'Rashid Al Nuaimi',
    phone: '+971509988776',
    cluster: 'Vardon',
    unit: 'VRD-204',
    intent: 'LANDLORD_ACQUISITION',
    sentiment: 'URGENT',
    confidence: 0.96,
    gorahaSaved: true,
    maryMatch: 'VRD-204-MATCH',
    lastMessage: 'Are you taking direct listings?',
    timestamp: '12:00',
  };

  it('renders AMGR-08-1-01 AI NINA badge and recommendation', () => {
    render(
      <NinaSmartAssistBanner isDark={true} selectedConv={sampleConv} onApplyAssist={vi.fn()} />
    );

    expect(screen.getByText('AMGR-08-1-01 AI NINA')).toBeInTheDocument();
    expect(screen.getByText(/Hot Landlord Acquisition/)).toBeInTheDocument();
    expect(screen.getByText(/Cross-Channel: Email \+ WA Follow-up/)).toBeInTheDocument();
  });

  it('calls onApplyAssist when clicking Use Draft', () => {
    const handleApply = vi.fn();
    render(
      <NinaSmartAssistBanner isDark={false} selectedConv={sampleConv} onApplyAssist={handleApply} />
    );

    const btn = screen.getByRole('button', { name: /Use Draft/i });
    fireEvent.click(btn);
    expect(handleApply).toHaveBeenCalledTimes(1);
    expect(handleApply.mock.calls[0][0]).toContain('Dear Rashid Al Nuaimi');
  });

  it('returns null if no selected conversation is provided', () => {
    const { container } = render(
      <NinaSmartAssistBanner isDark={true} selectedConv={undefined} onApplyAssist={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });
});
