import { AEGIS_DIRECTOR_PROFILES, type AegisDirectorProfile } from './aegisCommand.constants';

export type { AegisDirectorProfile };

export function resolveAegisDirector(memberId: string | null): AegisDirectorProfile | null {
  if (!memberId) return null;
  const normalized = memberId.trim().toLowerCase();
  if (!normalized) return null;

  return (
    AEGIS_DIRECTOR_PROFILES.find(
      dir => dir.id.toLowerCase() === normalized || dir.name.toLowerCase() === normalized
    ) ?? null
  );
}

export function filterAegisDirectors(query: string): readonly AegisDirectorProfile[] {
  const q = query.trim().toLowerCase();
  if (!q) return AEGIS_DIRECTOR_PROFILES;

  return AEGIS_DIRECTOR_PROFILES.filter(
    dir =>
      dir.name.toLowerCase().includes(q) ||
      dir.id.toLowerCase().includes(q) ||
      dir.roleTitle.toLowerCase().includes(q) ||
      dir.departmentName.toLowerCase().includes(q)
  );
}
