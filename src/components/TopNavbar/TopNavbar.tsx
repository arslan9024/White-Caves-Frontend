import React, { FC } from 'react';
import { Bell, Building2, ChevronDown, Cpu, Home, PanelLeft, PanelRight } from 'lucide-react';
import {
  NavbarContainer,
  NavWing,
  OverhangingLogoWrapper,
  NavLink,
  QuickActionBtn,
  ProfileMenuWrapper,
  ProfileTrigger,
} from './TopNavbar.style';
import { useTopNavbarLogic, TopNavbarProps } from './TopNavbar.logic';
import { UserPreferencesDropdown } from '../layout/PublicNavbar/UserPreferencesDropdown';
import { NotificationsDropdown } from './NotificationsDropdown';
import ThemeToggle from '../ThemeToggle';
import { ClearancePill } from './ClearancePill';
import { SocketHealthBadge } from './SocketHealthBadge';

export type { TopNavbarProps };

export const TopNavbar: FC<TopNavbarProps> = props => {
  const {
    scrolled,
    currentPath,
    user,
    displayName,
    initial,
    photoURL,
    isProfileOpen,
    setIsProfileOpen,
    toggleProfile,
    isNotificationsOpen,
    setIsNotificationsOpen,
    toggleNotifications,
    isRootDropdownOpen,
    toggleRootDropdown,
    activeWorkspace,
    handleSelectWorkspace,
    handleNavigate,
  } = useTopNavbarLogic(props);

  const isZen = props.isZenMode;

  if (isZen) {
    return (
      <header
        className="wc-zen-topbar"
        data-testid="wc-zen-topbar"
        style={{
          height: '42px',
          background: 'rgba(15, 23, 42, 0.95)',
          borderBottom: '1px solid rgba(239, 68, 68, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          zIndex: 1000,
          position: props.sticky ? 'sticky' : 'relative',
          top: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            onClick={() => handleNavigate(props.homeRoute || '/dashboard')}
            title="Return to Dashboard"
            data-testid="zen-logo-ring"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              border: '2px solid #EF4444',
              padding: '2px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#FFFFFF',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.4)',
            }}
          >
            <img
              src="/company-logo.jpg"
              alt="White Caves Logo"
              style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'contain' }}
            />
          </div>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#F8FAFC',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            AICC Zen Workspace
          </span>
          <button
            type="button"
            data-testid="zen-back-to-cockpit-btn"
            onClick={() => handleNavigate('/dashboard')}
            style={{
              padding: '3px 9px',
              borderRadius: '6px',
              background: 'rgba(239, 68, 68, 0.16)',
              border: '1px solid rgba(239, 68, 68, 0.45)',
              color: '#FCA5A5',
              fontSize: '0.68rem',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ← MD Cockpit
          </button>
          <SocketHealthBadge />
          <button
            type="button"
            data-testid="zen-open-sanctum-btn"
            onClick={() => handleNavigate('/aicc-sanctum')}
            style={{
              padding: '3px 9px',
              borderRadius: '6px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              color: '#E2E8F0',
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            AICC-Sanctum
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ClearancePill />
          <ThemeToggle compact={true} />

          <div style={{ position: 'relative' }}>
            <QuickActionBtn
              onClick={toggleNotifications}
              title="Notifications & Escalations"
              aria-label="Notifications"
              style={{ width: '28px', height: '28px' }}
            >
              <Bell size={13} />
              <div className="alert-pip" />
            </QuickActionBtn>
            <NotificationsDropdown
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
            />
          </div>

          <ProfileMenuWrapper>
            <ProfileTrigger
              onClick={toggleProfile}
              aria-expanded={isProfileOpen}
              aria-label="User profile and preferences"
              data-testid="profile-trigger"
              style={{ padding: '2px 8px', height: '28px' }}
            >
              <div
                className="avatar"
                style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}
              >
                {photoURL ? <img src={photoURL} alt={displayName} /> : initial}
              </div>
              <ChevronDown size={11} color="#EF4444" />
            </ProfileTrigger>
            {isProfileOpen && (
              <UserPreferencesDropdown user={user} onClose={() => setIsProfileOpen(false)} />
            )}
          </ProfileMenuWrapper>
        </div>
      </header>
    );
  }

  return (
    <NavbarContainer
      $sticky={props.sticky}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{
        boxShadow: scrolled ? '0 4px 24px rgba(0, 0, 0, 0.12)' : '0 4px 20px rgba(0, 0, 0, 0.04)',
      }}
      data-testid="top-navbar"
    >
      {/* ── Left Wing: Left Sidebar Toggle + Root "White Caves" Dropdown ── */}
      <NavWing $align="left">
        <button
          type="button"
          onClick={props.onToggleLeftSidebar ?? props.onToggleSidebar}
          data-testid="navbar-toggle-left-sidebar"
          aria-label="Toggle Left Sidebar"
          aria-pressed={Boolean(props.isLeftSidebarOpen)}
          title="Toggle Left Sidebar (White Caves HQ)"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:border-red-500 hover:text-red-600 transition-colors cursor-pointer"
        >
          <PanelLeft size={18} />
        </button>

        <div style={{ position: 'relative' }}>
          <NavLink
            $active={
              currentPath === '/' ||
              currentPath.startsWith('/dashboard') ||
              currentPath.startsWith('/crm')
            }
            onClick={toggleRootDropdown}
            data-testid="navbar-root-white-caves"
            aria-expanded={isRootDropdownOpen}
            aria-haspopup="menu"
            title="White Caves — Switch Root Workspace"
            className="min-h-[44px] inline-flex items-center gap-2"
          >
            <Home size={15} />
            <span>White Caves</span>
            <ChevronDown size={14} />
          </NavLink>

          {isRootDropdownOpen && (
            <div
              role="menu"
              data-testid="navbar-root-dropdown"
              className="absolute left-0 top-full mt-2 w-60 rounded-xl border border-slate-200 bg-white shadow-xl p-1.5 z-[1100]"
            >
              <button
                type="button"
                role="menuitem"
                data-testid="root-option-hq"
                onClick={() => handleSelectWorkspace('WHITE_CAVES_HQ')}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm font-semibold transition-colors cursor-pointer ${
                  activeWorkspace === 'WHITE_CAVES_HQ'
                    ? 'bg-red-50 text-red-600'
                    : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Building2 size={16} />
                <span>White Caves HQ</span>
              </button>
              <button
                type="button"
                role="menuitem"
                data-testid="root-option-sanctum"
                onClick={() => handleSelectWorkspace('AICC_SANCTUM')}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm font-semibold transition-colors cursor-pointer ${
                  activeWorkspace === 'AICC_SANCTUM'
                    ? 'bg-red-50 text-red-600'
                    : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Cpu size={16} />
                <span>AICC-Sanctum</span>
              </button>
            </div>
          )}
        </div>
      </NavWing>

      {/* ── Central Overhanging Logo (64px, 50% overhang, Dead Center) ──── */}
      <OverhangingLogoWrapper
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          const targetHome =
            props.homeRoute ||
            (currentPath.startsWith('/dashboard') || currentPath.startsWith('/crm')
              ? '/dashboard'
              : '/');
          handleNavigate(targetHome);
        }}
        title={
          currentPath.startsWith('/dashboard')
            ? 'White Caves Dashboard Home'
            : 'White Caves Real Estate LLC — Sovereign Real Estate OS'
        }
        data-testid="navbar-logo-home"
      >
        <img src="/company-logo.jpg" alt="White Caves Logo" />
      </OverhangingLogoWrapper>

      {/* ── Right Wing: Notifications & Centralized Profile Menu ── */}
      <NavWing $align="right">
        {/* Clearance Pill & Light / Dark Mode Toggle */}
        <ClearancePill />
        <ThemeToggle compact={true} />

        {/* Notifications & Escalations */}
        <div style={{ position: 'relative' }}>
          <QuickActionBtn
            onClick={toggleNotifications}
            title="Notifications & Escalations"
            aria-label="Notifications"
          >
            <Bell size={16} />
            <div className="alert-pip" />
          </QuickActionBtn>
          <NotificationsDropdown
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
          />
        </div>

        {/* Centralized Profile Component (with telemetry, role badge, theme, and full suite) */}
        <ProfileMenuWrapper>
          <ProfileTrigger
            onClick={toggleProfile}
            aria-expanded={isProfileOpen}
            aria-label="User profile and preferences"
            data-testid="profile-trigger"
          >
            <div className="avatar">
              {photoURL ? <img src={photoURL} alt={displayName} /> : initial}
            </div>
            <div className="user-meta">
              <span className="name">{displayName}</span>
            </div>
            <ChevronDown size={14} color="#EF4444" />
          </ProfileTrigger>

          {isProfileOpen && (
            <UserPreferencesDropdown user={user} onClose={() => setIsProfileOpen(false)} />
          )}
        </ProfileMenuWrapper>

        <button
          type="button"
          onClick={props.onToggleRightSidebar}
          data-testid="navbar-toggle-right-sidebar"
          aria-label="Toggle Right Sidebar"
          aria-pressed={Boolean(props.isRightSidebarOpen)}
          title="Toggle Right Sidebar (AICC-Sanctum)"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:border-red-500 hover:text-red-600 transition-colors cursor-pointer"
        >
          <PanelRight size={18} />
        </button>
      </NavWing>
    </NavbarContainer>
  );
};

export default TopNavbar;
