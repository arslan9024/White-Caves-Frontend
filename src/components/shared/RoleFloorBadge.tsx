import React from 'react';
import { Shield } from 'lucide-react';

export interface RoleFloorBadgeProps {
  role?: string | null;
  department?: string | null;
  className?: string;
}

const formatRoleText = (role?: string | null): string => {
  if (!role) return 'Agent';
  return role
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());
};

export const RoleFloorBadge: React.FC<RoleFloorBadgeProps> = ({
  role,
  department,
  className = '',
}) => {
  const roleLabel = formatRoleText(role);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${className}`}
    >
      <Shield className="h-3 w-3 text-red-500" aria-hidden="true" />
      <span>{roleLabel}</span>
      {department ? (
        <span className="text-slate-400 dark:text-slate-500">· {department}</span>
      ) : null}
    </span>
  );
};
