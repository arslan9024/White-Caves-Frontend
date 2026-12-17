export function getProfileInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'WC').trim();
  if (!source) return 'WC';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function maskEmailAddress(email?: string | null): string {
  if (!email || !email.includes('@')) return 'owner@whitecaves.ae';
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local[0] ?? '*'}*@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(4, local.length - 2))}@${domain}`;
}

export function formatRoleLabel(role?: string | null): string {
  if (!role) return 'Executive';
  return role.replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}
