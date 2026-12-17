import React from 'react';
import { getProfileInitials, maskEmailAddress, formatRoleLabel } from './profileDisplay.fp';

export interface ProfileHeaderProps {
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
  role?: string | null;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  displayName,
  email,
  photoURL,
  role,
}) => {
  const initials = getProfileInitials(displayName, email);
  const maskedEmail = maskEmailAddress(email);
  const roleLabel = formatRoleLabel(role);

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 border-b border-slate-200 dark:border-slate-800">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E31E24] text-xs font-bold text-white">
        {photoURL ? (
          <img
            src={photoURL}
            alt={displayName || 'User'}
            loading="lazy"
            width={40}
            height={40}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
          {displayName || 'Company Owner'}
        </p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{maskedEmail}</p>
      </div>
      <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
        {roleLabel}
      </span>
    </div>
  );
};
