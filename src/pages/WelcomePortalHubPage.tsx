import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Home, KeyRound, ShieldCheck, Tag, ArrowRight } from 'lucide-react';
import { useAppSelector } from '../store/store';
import { selectSessionUser } from '../store/selectors/sessionSelectors';
import {
  buildAuthGatewayUrl,
  resolvePostLoginDestination,
  HUB_ORIGIN,
} from '../utils/routing/subdomainRole.fp';

interface PortalEntryCard {
  id: string;
  title: string;
  subtitle: string;
  roleKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PORTAL_CARDS: readonly PortalEntryCard[] = [
  {
    id: 'tenant',
    title: 'Tenant Portal',
    subtitle: 'Leases, Ejari certificates, rent schedule & maintenance requests.',
    roleKey: 'tenant',
    icon: KeyRound,
  },
  {
    id: 'landlord',
    title: 'Landlord Portal',
    subtitle: 'Portfolio yield, occupancy, statements & property approvals.',
    roleKey: 'landlord',
    icon: Building2,
  },
  {
    id: 'buyer',
    title: 'Buyer Portal',
    subtitle: 'Saved properties, viewings, offers & DLD transfer milestones.',
    roleKey: 'buyer',
    icon: Home,
  },
  {
    id: 'seller',
    title: 'Seller Portal',
    subtitle: 'Listing performance, valuation insights & buyer offers.',
    roleKey: 'seller',
    icon: Tag,
  },
  {
    id: 'staff',
    title: 'Team / Staff Login',
    subtitle: 'White Caves CRM, deal pipeline, compliance & operations.',
    roleKey: 'hub',
    icon: ShieldCheck,
  },
];

export const WelcomePortalHubPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector(selectSessionUser);
  const isAuthLoading = useAppSelector(state => state.user.isLoading);

  useEffect(() => {
    if (isAuthLoading || !user) return;

    const roles = Array.isArray((user as { roles?: string[] }).roles)
      ? ((user as { roles?: string[] }).roles as string[])
      : user.role
        ? [user.role]
        : [];

    const dest = resolvePostLoginDestination({
      userRoles: roles,
      defaultRole: user.role ?? null,
    });

    if (dest === HUB_ORIGIN) {
      navigate('/dashboard', { replace: true });
      return;
    }

    if (typeof window !== 'undefined' && window.location.origin !== dest) {
      window.location.replace(dest);
    }
  }, [user, isAuthLoading, navigate]);

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col justify-between">
      <header className="border-b border-slate-800 bg-[#0F172A]/95">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E31E24] font-bold text-white tracking-tight">
              WC
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight text-white">White Caves</p>
              <p className="text-xs text-slate-400">Dubai Real Estate Portal Hub</p>
            </div>
          </div>
          <a
            href={buildAuthGatewayUrl('hub')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E31E24] px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 transition-colors"
          >
            Sign In
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-6 py-12 flex-1">
        <div className="max-w-2xl mb-10">
          <span className="inline-block rounded-full bg-[#E31E24]/15 px-3 py-1 text-xs font-semibold text-[#E31E24] mb-4">
            app.whitecaves.com
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
            Welcome to White Caves
          </h1>
          <p className="text-slate-300 text-base">
            Select your portal below to continue through our centralized SSO gateway.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PORTAL_CARDS.map(card => {
            const Icon = card.icon;
            const href = buildAuthGatewayUrl(card.roleKey);
            return (
              <a
                key={card.id}
                href={href}
                data-testid={`portal-card-${card.id}`}
                className="group rounded-xl border border-slate-800 bg-white text-[#0F172A] p-6 shadow-sm hover:border-[#E31E24] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#0F172A] text-white mb-4 group-hover:bg-[#E31E24] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F172A] mb-1.5">{card.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.subtitle}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E31E24]">
                  Continue
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </a>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-slate-800 py-5 px-6 text-center text-xs text-slate-400">
        White Caves Real Estate LLC · Dubai, UAE
      </footer>
    </div>
  );
};

export default WelcomePortalHubPage;
