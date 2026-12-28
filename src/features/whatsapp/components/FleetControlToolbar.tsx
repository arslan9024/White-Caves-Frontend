// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetControlToolbar.tsx
// AEGIS V6.0 | Fleet Control Panel Wrapper (< 150 lines, AEG-042)
// ============================================================================

import React from 'react';
import { UnifiedControlPanel } from '@/components/ui/UnifiedControlPanel';
import type { FleetFilterTab, FleetRoleFilter } from '../types/fleet.types';

const STATUS_OPTIONS: readonly { id: FleetFilterTab; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'READY', label: 'Online' },
  { id: 'NEEDS_PAIRING', label: 'Needs Pairing' },
  { id: 'UNDER_REVIEW', label: 'Under Review' },
  { id: 'COOLDOWN', label: 'Cooldown' },
  { id: 'DISCONNECTED', label: 'Disconnected' },
];

const ROLE_OPTIONS: readonly { id: string; label: string }[] = [
  { id: 'ALL', label: 'All Roles' },
  { id: 'MASTER', label: 'Master' },
  { id: 'HUNTER', label: 'Hunter' },
  { id: 'EMPLOYEE', label: 'Employee' },
];

export interface FleetControlToolbarProps {
  readonly statusFilter: FleetFilterTab;
  readonly roleFilter?: FleetRoleFilter;
  readonly counts: Record<FleetFilterTab, number>;
  readonly searchQuery: string;
  readonly onFilterChange: (tab: FleetFilterTab) => void;
  readonly onRoleFilterChange?: (role: FleetRoleFilter) => void;
  readonly onSearchChange: (query: string) => void;
}

export const FleetControlToolbar: React.FC<FleetControlToolbarProps> = ({
  statusFilter,
  roleFilter = 'ALL',
  counts,
  searchQuery,
  onFilterChange,
  onRoleFilterChange,
  onSearchChange,
}) => {
  return (
    <UnifiedControlPanel
      testId="fleet-control-toolbar"
      searchQuery={searchQuery}
      searchPlaceholder="Search SIMs..."
      onSearchChange={onSearchChange}
      filterGroups={[
        ...(onRoleFilterChange
          ? [
              {
                id: 'role',
                ariaLabel: 'Fleet role filters',
                activeId: roleFilter,
                options: ROLE_OPTIONS,
                onChange: (id: string) => onRoleFilterChange(id as FleetRoleFilter),
              },
            ]
          : []),
        {
          id: 'status',
          ariaLabel: 'Fleet status filters',
          activeId: statusFilter,
          options: STATUS_OPTIONS.map(o => ({
            id: o.id,
            label: o.label,
            count: counts[o.id] ?? 0,
          })),
          onChange: id => onFilterChange(id as FleetFilterTab),
        },
      ]}
    />
  );
};
