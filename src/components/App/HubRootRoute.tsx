import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/store';
import { selectSessionUser } from '../../store/selectors/sessionSelectors';
import {
  HUB_ORIGIN,
  resolvePortalFromHost,
  resolvePostLoginDestination,
} from '../../utils/routing/subdomainRole.fp';
import { WelcomePortalHubPage } from '../../pages/WelcomePortalHubPage';
import { HomePage } from './App.pages';

export const HubRootRoute: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector(selectSessionUser);
  const isAuthLoading = useAppSelector(state => state.user.isLoading);
  const portal = resolvePortalFromHost();

  useEffect(() => {
    if (portal !== 'hub' || isAuthLoading || !user) return;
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
  }, [portal, isAuthLoading, user, navigate]);

  if (portal === 'hub' && !user) {
    return <WelcomePortalHubPage />;
  }
  return <HomePage />;
};
