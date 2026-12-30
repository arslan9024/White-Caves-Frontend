import React, { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { useAppSelector } from '../../store/store';
import { selectSessionUser } from '../../store/selectors/sessionSelectors';
import {
  getOriginForRole,
  isLocalDevHost,
  resolvePortalFromHost,
  type PortalRole,
} from '../../utils/routing/subdomainRole.fp';

const PORTAL_LABELS: Record<PortalRole, string> = {
  hub: 'Staff',
  auth: 'Auth',
  tenant: 'Tenant',
  landlord: 'Landlord',
  buyer: 'Buyer',
  seller: 'Seller',
  captain: 'Captain',
  hunter: 'Hunter',
  agent: 'Agent',
  employee: 'Employee',
  md: 'MD',
};

const SWITCHABLE_ROLES: ReadonlySet<string> = new Set(['tenant', 'landlord', 'buyer', 'seller']);

function buildRoleSwitchUrl(role: string): string {
  if (typeof window !== 'undefined' && isLocalDevHost(window.location.hostname)) {
    const url = new URL(window.location.href);
    url.searchParams.set('portal', role);
    return url.toString();
  }
  return getOriginForRole(role);
}

export const PortalRoleSwitcherPill: React.FC = () => {
  const user = useAppSelector(selectSessionUser);
  const [open, setOpen] = useState(false);

  const activePortal = resolvePortalFromHost();
  const activeLabel = PORTAL_LABELS[activePortal] || 'Staff';

  const rawRoles: string[] = user
    ? Array.isArray((user as { roles?: string[] }).roles)
      ? ((user as { roles?: string[] }).roles as string[])
      : user.role
        ? [user.role]
        : []
    : [];

  const availableRoles = Array.from(
    new Set(rawRoles.map(r => r.toLowerCase().trim()).filter(r => SWITCHABLE_ROLES.has(r)))
  );

  const isMultiRole = availableRoles.length >= 2;

  const handleSelectRole = (role: string) => {
    setOpen(false);
    const targetUrl = buildRoleSwitchUrl(role);
    if (typeof window !== 'undefined') {
      window.location.assign(targetUrl);
    }
  };

  if (!isMultiRole) {
    return (
      <span
        data-testid="portal-role-badge"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E31E24]/30 bg-[#0F172A] px-3 py-1 text-xs font-semibold text-white"
      >
        <ShieldCheck className="h-3.5 w-3.5 text-[#E31E24]" />
        <span>{activeLabel}</span>
      </span>
    );
  }

  return (
    <div className="relative inline-block text-left" data-testid="portal-role-switcher">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E31E24] bg-[#0F172A] px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
      >
        <ShieldCheck className="h-3.5 w-3.5 text-[#E31E24]" />
        <span>{activeLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 mt-1.5 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg z-50"
        >
          {availableRoles.map(role => {
            const label = PORTAL_LABELS[role as PortalRole] || role;
            const isCurrent = role === activePortal;
            return (
              <li key={role}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  onClick={() => handleSelectRole(role)}
                  className={`w-full text-left px-3 py-1.5 text-xs font-medium transition-colors ${
                    isCurrent ? 'bg-[#E31E24] text-white' : 'text-[#0F172A] hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
