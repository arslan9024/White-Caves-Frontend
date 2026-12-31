import React, { Suspense } from 'react';
import { Navigate, Route } from 'react-router-dom';
import SuspenseLoader from '../common/SuspenseLoader';
import RouteErrorBoundary from '../RouteErrorBoundary';
import { ProtectedRoute } from './ProtectedRoute';
import { AiccSanctumView } from '../../portals/md/aicc';
import { AegisCommandView } from '../../portals/md/aegis';
import { WhiteCavesHqView } from '../../portals/md/hq';

const MD_SOVEREIGN_ROLES = ['owner', 'managing_director', 'founder', 'ceo', 'admin'];

const MD_SOVEREIGN_ROUTES = [
  {
    path: '/dashboard/hq',
    section: 'White Caves HQ — 13-Floor Human Tower',
    view: WhiteCavesHqView,
  },
  {
    path: '/dashboard/aicc-sanctum',
    section: 'AICC-Sanctum Executive Command Hub',
    view: AiccSanctumView,
  },
  {
    path: '/dashboard/aegis-command',
    section: 'AEGIS Sovereign Engineering Command',
    view: AegisCommandView,
  },
] as const;

const MD_SOVEREIGN_REDIRECTS = [
  { path: '/white-caves-hq', to: '/dashboard/hq' },
  { path: '/aicc-sanctum', to: '/dashboard/aicc-sanctum' },
] as const;

export function renderMdSovereignRoutes() {
  return [
    ...MD_SOVEREIGN_ROUTES.map(({ path, section, view: View }) => (
      <Route
        key={path}
        path={path}
        element={
          <ProtectedRoute allowedRoles={MD_SOVEREIGN_ROLES}>
            <RouteErrorBoundary section={section}>
              <Suspense fallback={<SuspenseLoader />}>
                <View />
              </Suspense>
            </RouteErrorBoundary>
          </ProtectedRoute>
        }
      />
    )),
    ...MD_SOVEREIGN_REDIRECTS.map(({ path, to }) => (
      <Route
        key={path}
        path={path}
        element={
          <ProtectedRoute allowedRoles={MD_SOVEREIGN_ROLES}>
            <Navigate to={to} replace />
          </ProtectedRoute>
        }
      />
    )),
  ];
}
