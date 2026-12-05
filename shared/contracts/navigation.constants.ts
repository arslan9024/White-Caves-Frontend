export type RootWorkspaceId = 'WHITE_CAVES_HQ' | 'AICC_SANCTUM';

export type SidebarSide = 'LEFT' | 'RIGHT';

export interface RootWorkspaceConfig {
  readonly id: RootWorkspaceId;
  readonly label: string;
  readonly shortLabel: string;
  readonly icon: 'Building2' | 'Cpu';
  readonly boundSidebar: SidebarSide;
  readonly defaultRoute: string;
}

export const ROOT_WORKSPACES: Record<RootWorkspaceId, RootWorkspaceConfig> = {
  WHITE_CAVES_HQ: {
    id: 'WHITE_CAVES_HQ',
    label: 'White Caves HQ',
    shortLabel: 'HQ',
    icon: 'Building2',
    boundSidebar: 'LEFT',
    defaultRoute: '/dashboard',
  },
  AICC_SANCTUM: {
    id: 'AICC_SANCTUM',
    label: 'AICC-Sanctum',
    shortLabel: 'Sanctum',
    icon: 'Cpu',
    boundSidebar: 'RIGHT',
    defaultRoute: '/dashboard/aiams',
  },
} as const;

export const RESPONSIVE_NAV_RULES = {
  MIN_TOUCH_TARGET_PX: 44,
  TABLET_MAX_WIDTH_PX: 1024,
  SINGLE_DRAWER_ON_MOBILE: true,
} as const;
