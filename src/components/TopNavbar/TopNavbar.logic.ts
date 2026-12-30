import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useUserRole } from '../../context/UserRoleContext';
import { ROOT_WORKSPACES, RootWorkspaceId } from '../../../shared/contracts/navigation.constants';
import { isUtilityRoutePath } from '../../../shared/contracts/layoutShell.fp';

export interface TopNavbarProps {
  isMDMode?: boolean; // Managing Director Mode
  sticky?: boolean;
  onToggleSidebar?: () => void;
  onToggleLeftSidebar?: () => void;
  onToggleRightSidebar?: () => void;
  onSelectWorkspace?: (workspaceId: RootWorkspaceId) => void;
  activeWorkspace?: RootWorkspaceId;
  isLeftSidebarOpen?: boolean;
  isRightSidebarOpen?: boolean;
  onOpenDeptManager?: () => void;
  homeRoute?: string;
  isZenMode?: boolean;
}

export const useTopNavbarLogic = (props: TopNavbarProps = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { role, accessLevel, isFounder, isManagingDirector, user, loginAsRole } = useUserRole();
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const lastScrollY = useRef(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isRootDropdownOpen, setIsRootDropdownOpen] = useState(false);
  const [localWorkspace, setLocalWorkspace] = useState<RootWorkspaceId>(
    props.activeWorkspace ?? 'WHITE_CAVES_HQ'
  );

  const activeWorkspace = props.activeWorkspace ?? localWorkspace;

  useEffect(() => {
    const handleScroll = (event?: Event) => {
      const target = event?.target;
      const containerScrollTop = target instanceof HTMLElement ? target.scrollTop : window.scrollY;
      const currentY = Math.max(window.scrollY, containerScrollTop);
      setScrolled(currentY > 20);

      if (currentY <= 48) {
        setHiddenOnScroll(false);
      } else if (currentY > lastScrollY.current + 8) {
        setHiddenOnScroll(true);
      } else if (currentY < lastScrollY.current - 8) {
        setHiddenOnScroll(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, []);

  const handleNavigate = useCallback(
    (path: string) => {
      setIsProfileOpen(false);
      setIsNotificationsOpen(false);
      setIsRootDropdownOpen(false);
      navigate(path);
    },
    [navigate]
  );

  const toggleProfile = useCallback(() => {
    setIsNotificationsOpen(false);
    setIsRootDropdownOpen(false);
    setIsProfileOpen(prev => !prev);
  }, []);

  const toggleNotifications = useCallback(() => {
    setIsProfileOpen(false);
    setIsRootDropdownOpen(false);
    setIsNotificationsOpen(prev => !prev);
  }, []);

  const toggleRootDropdown = useCallback(() => {
    setIsProfileOpen(false);
    setIsNotificationsOpen(false);
    setIsRootDropdownOpen(prev => !prev);
  }, []);

  const handleSelectWorkspace = useCallback(
    (workspaceId: RootWorkspaceId) => {
      const target = ROOT_WORKSPACES[workspaceId];
      if (!target) return;
      setLocalWorkspace(workspaceId);
      setIsRootDropdownOpen(false);
      props.onSelectWorkspace?.(workspaceId);
      if (!isUtilityRoutePath(location.pathname)) {
        navigate(target.defaultRoute);
      }
    },
    [location.pathname, navigate, props.onSelectWorkspace]
  );

  const displayName = user?.name || 'Executive Owner';
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'W';
  const photoURL = user?.photoURL;

  return {
    scrolled,
    hiddenOnScroll: hiddenOnScroll && !isProfileOpen && !isNotificationsOpen && !isRootDropdownOpen,
    currentPath: location.pathname,
    isDark,
    toggleTheme,
    role,
    accessLevel,
    isFounder,
    isManagingDirector,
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
    setIsRootDropdownOpen,
    toggleRootDropdown,
    activeWorkspace,
    handleSelectWorkspace,
    loginAsRole,
    handleNavigate,
  };
};
