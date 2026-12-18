import React, { useEffect, useState } from 'react';
import { computeAvatarGradient, computeInitials } from '../../features/profile/profileMath.fp';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: AvatarSize;
  online?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
};

const DOT_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-1.5 w-1.5',
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
  xl: 'h-4 w-4',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarUrl,
  size = 'md',
  online,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setImgError(false);
    setLoaded(false);
  }, [avatarUrl]);

  const showImage = Boolean(avatarUrl && !imgError);
  const initials = computeInitials(name);
  const gradient = computeAvatarGradient(name);

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${className}`}>
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${gradient} font-semibold text-white shadow-sm ring-2 ring-white/80 dark:ring-slate-800 ${SIZE_CLASSES[size]}`}
      >
        {showImage ? (
          <img
            src={avatarUrl ?? undefined}
            alt={name}
            onLoad={() => setLoaded(true)}
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-opacity duration-200 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <span aria-label={name}>{initials}</span>
        )}
      </div>
      {online !== undefined && (
        <span
          aria-label={online ? 'Online' : 'Offline'}
          className={`absolute bottom-0 right-0 rounded-full ring-2 ring-white dark:ring-slate-900 ${
            online ? 'bg-emerald-500' : 'bg-slate-400'
          } ${DOT_CLASSES[size]}`}
        />
      )}
    </div>
  );
};
