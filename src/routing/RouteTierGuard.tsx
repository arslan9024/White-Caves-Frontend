import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { resolveRouteTier } from './routeTier.fp';

interface RouteTierGuardProps {
  readonly userRole?: string;
}

export function RouteTierGuard({ userRole }: RouteTierGuardProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const resolution = resolveRouteTier(pathname, 'white-caves-frontend', userRole);
    if (resolution.status === 'REDIRECT_WEB' && resolution.data?.targetUrl?.startsWith('http')) {
      window.location.replace(resolution.data.targetUrl);
      return;
    }
    if (resolution.status === 'FORBIDDEN_CONFIDENTIAL') {
      navigate('/dashboard', { replace: true });
    }
  }, [pathname, userRole, navigate]);

  return null;
}
