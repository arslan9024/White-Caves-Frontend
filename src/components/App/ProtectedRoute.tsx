import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import SuspenseLoader from '../common/SuspenseLoader';
import type { ProtectedRouteProps } from './App.config';
import { useProtectedRoute } from './ProtectedRoute.logic';
import { buildAuthGatewayRedirectUrl } from '../../utils/authRedirect.fp';

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const decision = useProtectedRoute(allowedRoles);
  const shouldRedirectToAuthGateway =
    decision.kind === 'redirect' &&
    decision.to === '/signin' &&
    typeof window !== 'undefined' &&
    window.location.hostname.toLowerCase() === 'app.whitecaves.com';

  useEffect(() => {
    if (shouldRedirectToAuthGateway) {
      window.location.assign(buildAuthGatewayRedirectUrl(window.location.href));
    }
  }, [shouldRedirectToAuthGateway]);

  if (decision.kind === 'loading' || shouldRedirectToAuthGateway) return <SuspenseLoader />;
  if (decision.kind === 'redirect') {
    return (
      <Navigate
        to={decision.to}
        replace
        state={decision.from ? { from: decision.from } : undefined}
      />
    );
  }
  return <>{children}</>;
}
