import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TuiWhatsAppAccountItem } from './TuiWhatsAppAccountItem';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

function makeAccount(status: WhatsAppFleetAccount['status']): WhatsAppFleetAccount {
  return {
    id: 'sim-02',
    label: 'Hunter SIM 02',
    phone: '+971500000002',
    role: 'Leasing Hunter',
    status,
    isCustom: false,
  };
}

describe('TuiWhatsAppAccountItem', () => {
  it('renders Reconnect for PAIRED and calls onReconnect', () => {
    const onReconnect = vi.fn();
    const onPair = vi.fn();
    render(
      <TuiWhatsAppAccountItem
        acc={makeAccount('PAIRED')}
        isReconnecting={false}
        reconnectingAll={false}
        onReconnect={onReconnect}
        onPair={onPair}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const btn = screen.getByRole('button', { name: 'Reconnect' });
    fireEvent.click(btn);
    expect(onReconnect).toHaveBeenCalledTimes(1);
    expect(onPair).not.toHaveBeenCalled();
  });

  it('renders Pair for OFFLINE and calls onPair', () => {
    const onReconnect = vi.fn();
    const onPair = vi.fn();
    render(
      <TuiWhatsAppAccountItem
        acc={makeAccount('OFFLINE')}
        isReconnecting={false}
        reconnectingAll={false}
        onReconnect={onReconnect}
        onPair={onPair}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const btn = screen.getByRole('button', { name: 'Pair' });
    fireEvent.click(btn);
    expect(onPair).toHaveBeenCalledTimes(1);
    expect(onReconnect).not.toHaveBeenCalled();
  });

  it('hides the action button for PAIRING and ONLINE', () => {
    const { rerender } = render(
      <TuiWhatsAppAccountItem
        acc={makeAccount('PAIRING')}
        isReconnecting={false}
        reconnectingAll={false}
        onReconnect={vi.fn()}
        onPair={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Reconnect' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pair' })).toBeNull();

    rerender(
      <TuiWhatsAppAccountItem
        acc={makeAccount('ONLINE')}
        isReconnecting={false}
        reconnectingAll={false}
        onReconnect={vi.fn()}
        onPair={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Reconnect' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pair' })).toBeNull();
  });
});
