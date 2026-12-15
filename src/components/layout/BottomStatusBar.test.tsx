import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BottomStatusBar } from './BottomStatusBar';
import {
  compactBreadcrumbSegments,
  FOOTER_COLLAPSED_STORAGE_KEY,
  FOOTER_MOBILE_TAB_STORAGE_KEY,
  sanitizeStatusLogMessage,
} from './bottomStatusBar.fp';

describe('BottomStatusBar (Adaptive Flex Unified Footer & AEG-043-P)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('masks sensitive property and owner contact fields in status logs', () => {
    const raw =
      'Lead updated dewaPremiseNo=12345678 municipalityNo=998877 doorNumber=42 ownerPhone=+971501234567 owner@example.com';
    const sanitized = sanitizeStatusLogMessage(raw);
    expect(sanitized).not.toContain('12345678');
    expect(sanitized).not.toContain('998877');
    expect(sanitized).not.toContain('42');
    expect(sanitized).not.toContain('+971501234567');
    expect(sanitized).not.toContain('owner@example.com');
    expect(sanitized).toContain('[MASKED]');
    expect(sanitized).toContain('[MASKED_EMAIL]');
  });

  it('renders pinned bottom status bar with RTL support, :5000 health, and role badge', () => {
    render(
      <BottomStatusBar
        dir="rtl"
        roleLabel="ACTING_CAPTAIN"
        pathnameOverride="/server-status/overview"
      />
    );
    const bar = screen.getByTestId('bottom-status-bar');
    expect(bar).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('ACTING_CAPTAIN')).toBeInTheDocument();
    expect(screen.getByText(':5000')).toBeInTheDocument();
    expect(screen.getByTestId('footer-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('footer-status-panel')).toBeInTheDocument();
  });

  it('middle-truncates deep breadcrumb paths so root and last 2 segments stay visible', () => {
    const onNavigate = vi.fn();
    render(
      <BottomStatusBar
        pathnameOverride="/dashboard/properties/dubai-marina/unit-402/ejari"
        onNavigate={onNavigate}
      />
    );
    expect(screen.getByText('White Caves HQ')).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByText('Unit 402')).toBeInTheDocument();
    expect(screen.getByText('Ejari')).toBeInTheDocument();

    fireEvent.click(screen.getByText('White Caves HQ'));
    expect(onNavigate).toHaveBeenCalledWith('/');
  });

  it('compacts segments only when exceeding maxVisible', () => {
    const short = [
      { id: '1', label: 'HQ', route: '/', isActive: false },
      { id: '2', label: 'Dashboard', route: '/dashboard', isActive: true },
    ];
    expect(compactBreadcrumbSegments(short, 4)).toHaveLength(2);
  });

  it('persists collapse/expand state in localStorage', () => {
    render(<BottomStatusBar pathnameOverride="/dashboard" />);
    expect(screen.getByTestId('bottom-status-bar')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('footer-collapse-btn'));
    expect(screen.getByTestId('bottom-status-bar-collapsed')).toBeInTheDocument();
    expect(window.localStorage.getItem(FOOTER_COLLAPSED_STORAGE_KEY)).toBe('true');

    fireEvent.click(screen.getByTestId('footer-expand-btn'));
    expect(screen.getByTestId('bottom-status-bar')).toBeInTheDocument();
    expect(window.localStorage.getItem(FOOTER_COLLAPSED_STORAGE_KEY)).toBe('false');
  });

  it('switches mobile tabs between Breadcrumbs and Status and persists selection', () => {
    render(<BottomStatusBar pathnameOverride="/dashboard" />);
    const statusTab = screen.getByTestId('footer-mobile-tab-status');
    fireEvent.click(statusTab);
    expect(window.localStorage.getItem(FOOTER_MOBILE_TAB_STORAGE_KEY)).toBe('status');

    const breadcrumbsTab = screen.getByTestId('footer-mobile-tab-breadcrumbs');
    fireEvent.click(breadcrumbsTab);
    expect(window.localStorage.getItem(FOOTER_MOBILE_TAB_STORAGE_KEY)).toBe('breadcrumbs');
  });
});
