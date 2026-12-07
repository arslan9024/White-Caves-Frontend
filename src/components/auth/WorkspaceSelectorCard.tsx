import React from 'react';
import { Building2, ShieldCheck, Briefcase, Home, ArrowRight } from 'lucide-react';
import { resolveRoleDashboardUrl } from '../../utils/authRedirect.fp';

export interface WorkspaceSelectorCardProps {
  roles: string[];
  returnTo?: string | null;
  onSelectRole?: (role: string, targetUrl: string) => void;
}

const ROLE_META: Record<string, { label: string; description: string; icon: React.ReactNode }> = {
  md: {
    label: 'MD Command Center',
    description: 'Executive oversight, 12-department mesh & financials',
    icon: <ShieldCheck className="w-5 h-5 text-[#EF4444]" />,
  },
  employee: {
    label: 'CRM & Agent Workspace',
    description: 'Leads, deals, viewings & commission pipeline',
    icon: <Briefcase className="w-5 h-5 text-[#EF4444]" />,
  },
  landlord: {
    label: 'Landlord Portal',
    description: 'Portfolio yield, Ejari contracts & payout statements',
    icon: <Building2 className="w-5 h-5 text-[#EF4444]" />,
  },
  tenant: {
    label: 'Tenant Portal',
    description: 'Lease agreements, cheques & maintenance requests',
    icon: <Home className="w-5 h-5 text-[#EF4444]" />,
  },
};

export const WorkspaceSelectorCard = React.memo(function WorkspaceSelectorCard({
  roles,
  returnTo,
  onSelectRole,
}: WorkspaceSelectorCardProps) {
  const handleSelect = (role: string) => {
    const targetUrl = resolveRoleDashboardUrl(role, returnTo);
    if (onSelectRole) {
      onSelectRole(role, targetUrl);
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.assign(targetUrl);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl bg-[#0F172A] border border-slate-800 p-6 shadow-2xl text-white">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#EF4444]">
          White Caves SSO
        </p>
        <h2 className="text-xl font-bold mt-1">Select Workspace</h2>
        <p className="text-sm text-slate-400 mt-1">
          Your account has access to multiple portals. Choose where to continue:
        </p>
      </div>

      <div className="space-y-3">
        {roles.map(role => {
          const key = role.toLowerCase();
          const meta = ROLE_META[key] || {
            label: `${role.toUpperCase()} Portal`,
            description: 'Access your White Caves workspace',
            icon: <Briefcase className="w-5 h-5 text-[#EF4444]" />,
          };

          return (
            <button
              key={role}
              type="button"
              onClick={() => handleSelect(role)}
              className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-[#EF4444]/60 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  {meta.icon}
                </div>
                <div>
                  <div className="font-semibold text-sm text-white">{meta.label}</div>
                  <div className="text-xs text-slate-400">{meta.description}</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
});
