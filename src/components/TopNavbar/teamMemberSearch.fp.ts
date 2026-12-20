import { SANCTUM_CANONICAL_ROSTER } from '../../portals/md/aicc/roster/sanctumRoster.data';
import {
  AEGIS_ENGINEERING_DIRECTORS,
  DEFAULT_TEAM_SEARCH_LIMIT,
  TEAM_LABELS,
  TEAM_ROUTE_PREFIXES,
  type SearchableTeamMember,
  type TeamDomain,
} from './teamMemberSearch.constants';

export type { SearchableTeamMember, TeamDomain };

function buildSanctumMemberRoute(id: string, departmentCode: string): string {
  return `${TEAM_ROUTE_PREFIXES.ZOE_SANCTUM}?member=${encodeURIComponent(id)}&dept=${encodeURIComponent(departmentCode)}`;
}

const ZOE_SANCTUM_MEMBERS: readonly SearchableTeamMember[] = SANCTUM_CANONICAL_ROSTER.map(emp => ({
  id: emp.id,
  name: emp.name,
  roleTitle: emp.roleTitle,
  departmentName: emp.departmentName,
  team: 'ZOE_SANCTUM',
  teamLabel: TEAM_LABELS.ZOE_SANCTUM,
  route: buildSanctumMemberRoute(emp.id, emp.departmentCode),
}));

export const ALL_SEARCHABLE_TEAM_MEMBERS: readonly SearchableTeamMember[] = [
  ...ZOE_SANCTUM_MEMBERS,
  ...AEGIS_ENGINEERING_DIRECTORS,
];

export function searchTeamMembers(
  query: string,
  limit = DEFAULT_TEAM_SEARCH_LIMIT
): readonly SearchableTeamMember[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_SEARCHABLE_TEAM_MEMBERS.slice(0, limit);

  return ALL_SEARCHABLE_TEAM_MEMBERS.filter(
    member =>
      member.name.toLowerCase().includes(q) ||
      member.id.toLowerCase().includes(q) ||
      member.roleTitle.toLowerCase().includes(q) ||
      member.departmentName.toLowerCase().includes(q) ||
      member.teamLabel.toLowerCase().includes(q)
  ).slice(0, limit);
}
