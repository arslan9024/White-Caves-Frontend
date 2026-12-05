import { ROOT_WORKSPACES, RootWorkspaceId, SidebarSide } from './navigation.constants';

export interface NavState {
  readonly activeWorkspace: RootWorkspaceId;
  readonly isRootDropdownOpen: boolean;
  readonly isLeftSidebarOpen: boolean;
  readonly isRightSidebarOpen: boolean;
  readonly isMobileOrTablet: boolean;
  readonly activeDrawerNodeId: string | null;
  readonly activeDrawerPath: readonly string[];
}

export type NavAction =
  | { readonly type: 'SELECT_ROOT_WORKSPACE'; readonly workspaceId: RootWorkspaceId }
  | { readonly type: 'TOGGLE_ROOT_DROPDOWN'; readonly open?: boolean }
  | { readonly type: 'TOGGLE_SIDEBAR'; readonly side: SidebarSide }
  | { readonly type: 'CLOSE_ALL_MOBILE_DRAWERS' }
  | {
      readonly type: 'OPEN_HIERARCHY_DRAWER';
      readonly nodeId: string;
      readonly hierarchyPath: readonly string[];
    }
  | { readonly type: 'CLOSE_HIERARCHY_DRAWER' }
  | { readonly type: 'SET_VIEWPORT_MOBILE_OR_TABLET'; readonly isMobileOrTablet: boolean };

export const createInitialNavState = (isMobileOrTablet = false): NavState => ({
  activeWorkspace: 'WHITE_CAVES_HQ',
  isRootDropdownOpen: false,
  isLeftSidebarOpen: !isMobileOrTablet,
  isRightSidebarOpen: false,
  isMobileOrTablet,
  activeDrawerNodeId: null,
  activeDrawerPath: [],
});

export const computeNextNavState = (currentState: NavState, action: NavAction): NavState => {
  const { isMobileOrTablet } = currentState;

  switch (action.type) {
    case 'SELECT_ROOT_WORKSPACE': {
      const target = ROOT_WORKSPACES[action.workspaceId];
      if (!target) return currentState;

      const openLeft = target.boundSidebar === 'LEFT';
      const openRight = target.boundSidebar === 'RIGHT';

      return {
        ...currentState,
        activeWorkspace: target.id,
        isRootDropdownOpen: false,
        isLeftSidebarOpen: openLeft
          ? true
          : isMobileOrTablet
            ? false
            : currentState.isLeftSidebarOpen,
        isRightSidebarOpen: openRight
          ? true
          : isMobileOrTablet
            ? false
            : currentState.isRightSidebarOpen,
        activeDrawerNodeId: null,
        activeDrawerPath: [],
      };
    }

    case 'TOGGLE_ROOT_DROPDOWN': {
      return {
        ...currentState,
        isRootDropdownOpen:
          typeof action.open === 'boolean' ? action.open : !currentState.isRootDropdownOpen,
      };
    }

    case 'TOGGLE_SIDEBAR': {
      const isLeft = action.side === 'LEFT';
      const nextOpen = isLeft ? !currentState.isLeftSidebarOpen : !currentState.isRightSidebarOpen;

      return {
        ...currentState,
        isRootDropdownOpen: false,
        isLeftSidebarOpen: isLeft
          ? nextOpen
          : isMobileOrTablet && nextOpen
            ? false
            : currentState.isLeftSidebarOpen,
        isRightSidebarOpen: !isLeft
          ? nextOpen
          : isMobileOrTablet && nextOpen
            ? false
            : currentState.isRightSidebarOpen,
        activeDrawerNodeId: nextOpen ? currentState.activeDrawerNodeId : null,
        activeDrawerPath: nextOpen ? currentState.activeDrawerPath : [],
      };
    }

    case 'CLOSE_ALL_MOBILE_DRAWERS': {
      return {
        ...currentState,
        isRootDropdownOpen: false,
        isLeftSidebarOpen: isMobileOrTablet ? false : currentState.isLeftSidebarOpen,
        isRightSidebarOpen: isMobileOrTablet ? false : currentState.isRightSidebarOpen,
        activeDrawerNodeId: null,
        activeDrawerPath: [],
      };
    }

    case 'OPEN_HIERARCHY_DRAWER': {
      const isSameNode = currentState.activeDrawerNodeId === action.nodeId;
      return {
        ...currentState,
        activeDrawerNodeId: isSameNode ? null : action.nodeId,
        activeDrawerPath: isSameNode ? [] : action.hierarchyPath,
      };
    }

    case 'CLOSE_HIERARCHY_DRAWER': {
      return {
        ...currentState,
        activeDrawerNodeId: null,
        activeDrawerPath: [],
      };
    }

    case 'SET_VIEWPORT_MOBILE_OR_TABLET': {
      if (currentState.isMobileOrTablet === action.isMobileOrTablet) {
        return currentState;
      }
      const nextLeft = action.isMobileOrTablet ? false : currentState.isLeftSidebarOpen;
      const nextRight = action.isMobileOrTablet ? false : currentState.isRightSidebarOpen;
      return {
        ...currentState,
        isMobileOrTablet: action.isMobileOrTablet,
        isLeftSidebarOpen: nextLeft,
        isRightSidebarOpen: nextRight,
        activeDrawerNodeId: action.isMobileOrTablet ? null : currentState.activeDrawerNodeId,
        activeDrawerPath: action.isMobileOrTablet ? [] : currentState.activeDrawerPath,
      };
    }

    default:
      return currentState;
  }
};
