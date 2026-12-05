import React from 'react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-base font-semibold',
  md: 'text-lg font-semibold',
  lg: 'text-2xl font-bold',
};

export const SectionHeader: React.FC<SectionHeaderProps> = React.memo(
  ({ title, subtitle, action, size = 'md', className = '' }) => {
    return (
      <div
        className={`flex items-center justify-between gap-4 pb-3 border-b border-subtle text-start ${className}`}
      >
        <div className="min-w-0 flex-1">
          <h2 className={`${SIZE_CLASSES[size]} text-primary truncate`}>{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-muted truncate">{subtitle}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    );
  }
);

SectionHeader.displayName = 'SectionHeader';
export default SectionHeader;
