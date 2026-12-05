import type { RootWorkspaceId, SidebarSide } from './navigation.constants';

export const UTILITY_ROUTES = ['/status-server', '/server-status', '/health', '/login'] as const;

export interface ShellSidebarState {
  readonly isLeftSidebarOpen: boolean;
  readonly isRightSidebarOpen: boolean;
  readonly activeDrawerNodeId: string | null;
}

export interface ShellState extends ShellSidebarState {
  readonly activeWorkspace: RootWorkspaceId;
  readonly isRootDropdownOpen: boolean;
  readonly isMobileOrTablet: boolean;
}

export type ShellCommand =
  | { readonly type: 'TOGGLE_SIDEBAR_BUTTON'; readonly side: SidebarSide }
  | { readonly type: 'SELECT_DROPDOWN_ITEM'; readonly item: RootWorkspaceId };

export const isUtilityRoutePath = (pathname: string): boolean => {
  const lower = pathname.toLowerCase();
  return UTILITY_ROUTES.some(route => lower.startsWith(route));
};

export const resolveInitialSidebarState = (
  pathname: string,
  isMobileOrTablet: boolean
): ShellSidebarState => {
  if (isUtilityRoutePath(pathname) || isMobileOrTablet) {
    return {
      isLeftSidebarOpen: false,
      isRightSidebarOpen: false,
      activeDrawerNodeId: null,
    };
  }

  return {
    isLeftSidebarOpen: true,
    isRightSidebarOpen: true,
    activeDrawerNodeId: null,
  };
};

export const applySidebarCommand = (state: ShellState, command: ShellCommand): ShellState => {
  const { isMobileOrTablet } = state;

  switch (command.type) {
    case 'TOGGLE_SIDEBAR_BUTTON': {
      const targetIsLeft = command.side === 'LEFT';
      const nextValue = targetIsLeft ? !state.isLeftSidebarOpen : !state.isRightSidebarOpen;

      return {
        ...state,
        isLeftSidebarOpen: targetIsLeft
          ? nextValue
          : isMobileOrTablet && nextValue
            ? false
            : state.isLeftSidebarOpen,
        isRightSidebarOpen: !targetIsLeft
          ? nextValue
          : isMobileOrTablet && nextValue
            ? false
            : state.isRightSidebarOpen,
        activeDrawerNodeId: nextValue ? state.activeDrawerNodeId : null,
      };
    }

    case 'SELECT_DROPDOWN_ITEM': {
      const isHQ = command.item === 'WHITE_CAVES_HQ';
      const isSameActive = state.activeWorkspace === command.item;

      const nextLeft = isHQ
        ? isSameActive
          ? !state.isLeftSidebarOpen
          : true
        : isMobileOrTablet
          ? false
          : state.isLeftSidebarOpen;

      const nextRight = !isHQ
        ? isSameActive
          ? !state.isRightSidebarOpen
          : true
        : isMobileOrTablet
          ? false
          : state.isRightSidebarOpen;

      return {
        ...state,
        activeWorkspace: command.item,
        isRootDropdownOpen: false,
        isLeftSidebarOpen: nextLeft,
        isRightSidebarOpen: nextRight,
        activeDrawerNodeId: null,
      };
    }

    default:
      return state;
  }
};
