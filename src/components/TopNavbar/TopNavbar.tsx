import React, { FC } from 'react';
import { Bell, ChevronDown, PanelLeft, PanelRight } from 'lucide-react';
import {
  NavbarContainer,
  NavWing,
  OverhangingLogoWrapper,
  QuickActionBtn,
  ProfileMenuWrapper,
  ProfileTrigger,
} from './TopNavbar.style';
import { useTopNavbarLogic, TopNavbarProps } from './TopNavbar.logic';
import { ProfileDropdownMenu } from '../../features/profile';
import { NotificationsDropdown } from './NotificationsDropdown';
import { ClearancePill } from './ClearancePill';
import { SocketHealthBadge } from './SocketHealthBadge';
import { TeamMemberSearch } from './TeamMemberSearch';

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
    handleNavigate,
  } = useTopNavbarLogic(props);

  const isZen = props.isZenMode;

  if (isZen) {
    return (
      <header
        className={`wc-zen-topbar h-[42px] bg-slate-900/95 border-b border-red-500/35 flex items-center justify-between px-4 z-[1000] top-0 ${
          props.sticky ? 'sticky' : 'relative'
        }`}
        data-testid="wc-zen-topbar"
      >
        <div className="flex items-center gap-2.5">
          <div
            onClick={() => handleNavigate(props.homeRoute || '/dashboard')}
            title="Return to Dashboard"
            data-testid="zen-logo-ring"
            className="w-7 h-7 rounded-full border-2 border-red-500 p-0.5 cursor-pointer flex items-center justify-center bg-white shadow-[0_0_10px_rgba(239,68,68,0.4)]"
          >
            <img
              src="/company-logo.jpg"
              alt="White Caves Logo"
              className="w-full h-full rounded-full object-contain"
            />
          </div>
          <span className="text-xs font-extrabold text-slate-50 tracking-wider uppercase">
            AICC Zen Workspace
          </span>
          <button
            type="button"
            data-testid="zen-back-to-cockpit-btn"
            onClick={() => handleNavigate('/dashboard')}
            className="px-2.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/45 text-red-300 text-[0.68rem] font-extrabold cursor-pointer"
          >
            ← MD Cockpit
          </button>
          <SocketHealthBadge />
          <button
            type="button"
            data-testid="zen-open-sanctum-btn"
            onClick={() => handleNavigate('/aicc-sanctum')}
            className="px-2.5 py-0.5 rounded-md bg-slate-900/85 border border-white/15 text-slate-200 text-[0.68rem] font-bold cursor-pointer"
          >
            AICC-Sanctum
          </button>
        </div>

        <div className="flex items-center gap-2">
          <ClearancePill />

          <div className="relative">
            <QuickActionBtn
              onClick={toggleNotifications}
              title="Notifications & Escalations"
              aria-label="Notifications"
              className="!w-7 !h-7"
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
              className="!px-2 !py-0.5 !h-7"
            >
              <div className="avatar !w-[22px] !h-[22px] !text-[0.65rem]">
                {photoURL ? <img src={photoURL} alt={displayName} /> : initial}
              </div>
              <ChevronDown size={11} color="#EF4444" />
            </ProfileTrigger>
            {isProfileOpen && (
              <ProfileDropdownMenu user={user} onClose={() => setIsProfileOpen(false)} />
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
      {/* ── Left Wing: Left Sidebar Toggle + Team Member Search ── */}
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

        <TeamMemberSearch onSelectMember={member => handleNavigate(member.route)} />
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
        {/* Clearance Pill (Theme switcher lives inside ProfileDropdownMenu) */}
        <ClearancePill />

        {/* Notifications & Escalations */}
        <div className="relative">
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
            <ProfileDropdownMenu user={user} onClose={() => setIsProfileOpen(false)} />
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
