/**
 * LindaUpgradesFeatures.test.tsx — Verification of New Linda CRM & Inspector Upgrades
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LindaChatFilterBar } from './LindaChatFilterBar';
import { LindaLeadDetailsCard } from './LindaLeadDetailsCard';
import { LindaTitleDeedStatusBadge } from './LindaTitleDeedStatusBadge';
import { LindaLiveTopBar } from './LindaLiveTopBar';
import { matchesLindaFilters } from './lindaChatFilters.formula';
import { lindaAudioToast } from './LindaAudioToastNotificationService';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';

const mockConv: LindaConversationItem = {
  id: 'conv-test-1',
  phone: '+971505760056',
  contactName: 'Rashid Al Maktoum',
  lastMessage: 'Yes, looking for a 3BR in Camelia',
  timestamp: '11:30 AM',
  unreadCount: 2,
  cluster: 'Camelia',
  unit: 'CAM-102',
  budgetAed: 120000,
  stage: 'stage_2',
  intent: 'LANDLORD_ACQUISITION',
  sentiment: 'URGENT',
  isCampaignLead: true,
};

describe('Linda WhatsApp CRM Advanced Upgrades Suite', () => {
  it('renders quick-pills and triggers cluster filter selection', () => {
    const handleSelectChatType = vi.fn();
    const handleSelectCluster = vi.fn();

    render(
      <LindaChatFilterBar
        isDark={true}
        accountOptions={[]}
        selectedAccount="ALL"
        chatTypeFilter="all"
        onSelectChatType={handleSelectChatType}
        selectedCluster="ALL"
        onSelectCluster={handleSelectCluster}
      />
    );

    expect(screen.getByTestId('wa-tab-hot_leads')).toBeDefined();
    expect(screen.getByTestId('wa-tab-replied')).toBeDefined();
    expect(screen.getByTestId('wa-tab-stage_2_closers')).toBeDefined();
    expect(screen.getByTestId('wa-tab-tenanted_dnd')).toBeDefined();

    fireEvent.click(screen.getByTestId('wa-tab-hot_leads'));
    expect(handleSelectChatType).toHaveBeenCalledWith('hot_leads');

    const clusterSelect = screen.getByTestId('wa-cluster-dropdown');
    fireEvent.change(clusterSelect, { target: { value: 'Camelia' } });
    expect(handleSelectCluster).toHaveBeenCalledWith('Camelia');
  });

  it('correctly filters conversations with pure FP matchesLindaFilters formula', () => {
    const matched = matchesLindaFilters(mockConv, {
      searchFilter: '',
      selectedAccount: 'ALL',
      chatTypeFilter: 'hot_leads',
      selectedCluster: 'Camelia',
      unreadOnly: false,
    });
    expect(matched).toBe(true);

    const nonMatchCluster = matchesLindaFilters(mockConv, {
      searchFilter: '',
      selectedAccount: 'ALL',
      chatTypeFilter: 'all',
      selectedCluster: 'Vardon',
      unreadOnly: false,
    });
    expect(nonMatchCluster).toBe(false);
  });

  it('renders DLD Rent Index benchmark chip and video tour share CTA in LindaLeadDetailsCard', () => {
    const handleShareTour = vi.fn();

    render(
      <LindaLeadDetailsCard
        conversation={mockConv}
        copiedPhone={false}
        onCopyPhone={() => {}}
        currentStage="stage_2"
        onSelectStage={() => {}}
        currentIntent="LANDLORD_ACQUISITION"
        onSelectIntent={() => {}}
        onShareTourVideo={handleShareTour}
      />
    );

    const benchmark = screen.getByTestId('linda-dld-rent-benchmark');
    expect(benchmark).toBeDefined();
    expect(benchmark.textContent).toContain('RERA:');

    const shareBtn = screen.getByTestId('linda-share-video-tour-btn');
    fireEvent.click(shareBtn);
    expect(handleShareTour).toHaveBeenCalledWith(
      expect.stringContaining('https://whitecaves.ae/rent/')
    );
  });

  it('expands inline OCR metadata drawer on LindaTitleDeedStatusBadge click', () => {
    render(
      <LindaTitleDeedStatusBadge
        status="verified"
        label="Title Deed"
        ocrMetadata={{
          ownerName: 'Rashid Al Maktoum',
          titleDeedId: 'DLD-TD-9941',
          plotNumber: 'PL-8812',
        }}
      />
    );

    const toggleBtn = screen.getByTestId('toggle-ocr-preview-btn');
    fireEvent.click(toggleBtn);

    const drawer = screen.getByTestId('linda-ocr-extracted-drawer');
    expect(drawer).toBeDefined();
    expect(drawer.textContent).toContain('DLD-TD-9941');
    expect(drawer.textContent).toContain('Rashid Al Maktoum');
  });

  it('renders sound and toast toggles in LindaLiveTopBar and controls audio service', () => {
    render(
      <LindaLiveTopBar
        isDark={true}
        isLiveConnected={true}
        heartbeatLatency={42}
        unreadOnly={false}
        unreadTotal={5}
        showContextPane={true}
        onToggleUnread={() => {}}
        onToggleContextPane={() => {}}
        selectedAccount="ALL"
      />
    );

    const soundBtn = screen.getByTestId('linda-sound-toggle-btn');
    const toastBtn = screen.getByTestId('linda-toast-toggle-btn');
    expect(soundBtn).toBeDefined();
    expect(toastBtn).toBeDefined();

    fireEvent.click(soundBtn);
    expect(lindaAudioToast.isSoundEnabled()).toBe(false);

    fireEvent.click(soundBtn);
    expect(lindaAudioToast.isSoundEnabled()).toBe(true);
  });
});
