/**
 * MDCommandStrip.tsx
 *
 * L5 executive chip strip for Managing Director sovereign landing.
 * Visible only when isManagingDirector is true (founder email / MD role).
 */

import React, { FC, memo, useEffect, useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import { apiClient } from '../../../utils/apiClient';
import { safeStorage } from '../../../utils/safeStorage';

export interface MDCommandStripProps {
  mdName?: string;
  mdEmail?: string | null;
  onOpenModule?: (moduleId: string) => void;
  /** @deprecated use onOpenModule */
  onLaunch?: (moduleId: string) => void;
}

const CHIPS: { id: string; label: string; icon: string; tone: string }[] = [
  { id: 'role_approvals', label: 'Role Approvals', icon: '\ud83d\udee1\ufe0f', tone: '#F59E0B' },
  { id: 'theodora', label: 'Treasury', icon: '\ud83d\udcb0', tone: '#10B981' },
  { id: 'compliance', label: 'Compliance', icon: '\u2696\ufe0f', tone: '#6366F1' },
  { id: 'overview', label: 'Override Desk', icon: '\u26a1', tone: '#EF4444' },
];

export const MDCommandStrip: FC<MDCommandStripProps> = memo(
  ({ mdName = 'Managing Director', mdEmail, onOpenModule, onLaunch }) => {
    const { isDark } = useTheme();
    const launch = onOpenModule || onLaunch;
    const [pendingRoleCount, setPendingRoleCount] = useState<number>(0);

    useEffect(() => {
      const token = safeStorage.get('token');
      if (!token) return;
      let cancelled = false;
      apiClient.setAuthToken(token);
      apiClient
        .get('/admin/role-requests')
        .then((res: unknown) => {
          if (cancelled) return;
          const payload = res as {
            data?: { requests?: Array<{ status?: string }> };
            requests?: Array<{ status?: string }>;
          };
          const requests = payload?.data?.requests ?? payload?.requests ?? [];
          const pending = requests.filter(r => r.status === 'pending').length;
          setPendingRoleCount(pending);
        })
        .catch(() => {
          // Non-blocking: badge simply stays hidden if endpoint is unavailable
        });
      return () => {
        cancelled = true;
      };
    }, []);

    return (
      <div
        data-testid="md-command-strip"
        role="region"
        aria-label="Managing Director Command Strip"
        className={`flex items-center gap-2 flex-wrap px-3.5 py-2 mb-3 rounded-xl border ${
          isDark ? 'bg-slate-900/80 border-red-500/35' : 'bg-slate-100/80 border-red-500/25'
        }`}
      >
        <div className="flex flex-col mr-2">
          <span className="text-[0.72rem] font-extrabold tracking-wider uppercase text-red-500">
            👑 MD L5
          </span>
          <span
            className={`text-[0.7rem] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
          >
            {mdName}
            {mdEmail ? ` · ${mdEmail}` : ''}
          </span>
        </div>
        {CHIPS.map(chip => (
          <button
            key={chip.id}
            type="button"
            onClick={() => launch?.(chip.id)}
            title={chip.label}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold cursor-pointer shadow-sm ${
              isDark
                ? 'bg-slate-900 text-slate-50 border-slate-700'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            <span aria-hidden>{chip.icon}</span>
            {chip.label}
            {chip.id === 'role_approvals' && pendingRoleCount > 0 && (
              <span
                data-testid="md-pending-role-badge"
                className="bg-red-500 text-white rounded-full px-1.5 py-0.5 text-[0.68rem] font-extrabold leading-tight"
              >
                {pendingRoleCount}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }
);

export default MDCommandStrip;
