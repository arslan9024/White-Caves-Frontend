import React, { FC, Suspense, lazy } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { PageLoader } from '../components/layout/PageLoader';
import { OntologyBreadcrumbBar } from './OntologyBreadcrumbBar';
import {
  evaluateBranchAccess,
  resolveLegacyFlatRoute,
  resolveRoleSubdomain,
} from './subdomainOntology.fp';
import { evaluateMdSubdomainAccess } from './mdSubdomainLock.fp';
import { useAppSelector } from '../store/hooks';
import type { OntologyBranch } from './subdomainOntology.types';

const MdPortalView = lazy(() => import('../portals/md'));
const AiccSanctumView = lazy(() =>
  import('../portals/md/aicc').then(m => ({ default: m.AiccSanctumView }))
);
const WhiteCavesHqView = lazy(() =>
  import('../portals/md/hq').then(m => ({ default: m.WhiteCavesHqView }))
);
const EmployeePortalView = lazy(() => import('../portals/employee'));
const CaptainWorkspacePage = lazy(() =>
  import('../features/captain/CaptainWorkspacePage').then(m => ({
    default: m.CaptainWorkspacePage,
  }))
);
const HunterPortalWorkspace = lazy(() => import('../components/hunter/HunterPortalWorkspace'));

interface BranchWorkspaceProps {
  readonly branch: OntologyBranch;
}

export const BranchWorkspace: FC<BranchWorkspaceProps> = ({ branch }) => {
  const { actorId = 'unknown', taskSlug = 'overview' } = useParams<{
    actorId: string;
    taskSlug: string;
  }>();
  const location = useLocation();
  const userRole = useAppSelector(state => state.auth?.user?.role);
  const authLoading = useAppSelector(state => state.auth?.loading);
  const subdomain = resolveRoleSubdomain(
    typeof window !== 'undefined' ? window.location.hostname : 'localhost',
    location.search
  );

  if (subdomain === 'md' && authLoading) {
    return <PageLoader />;
  }

  const mdAccess = evaluateMdSubdomainAccess(userRole, location.pathname);
  if (subdomain === 'md' && userRole && !mdAccess.allowed && mdAccess.redirectTo) {
    return <Navigate to={mdAccess.redirectTo} replace />;
  }

  const access = evaluateBranchAccess(subdomain, location.pathname);
  if (!access.allowed && access.redirectTo) {
    return <Navigate to={access.redirectTo} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
      <OntologyBreadcrumbBar
        subdomain={subdomain}
        branch={branch}
        actorId={actorId}
        taskSlug={taskSlug}
      />
      <div className="flex-1">
        <Suspense fallback={<PageLoader />}>
          {branch === 'aicc-sanctum' &&
            (taskSlug === 'sanctum-mesh' || taskSlug === 'mesh' || taskSlug === 'telemetry' ? (
              <AiccSanctumView />
            ) : (
              <MdPortalView />
            ))}
          {branch === 'white-caves-hq' &&
            subdomain === 'md' &&
            (taskSlug === 'hub-tower' || taskSlug === 'hq' || taskSlug === 'tower') && (
              <WhiteCavesHqView />
            )}
          {branch === 'white-caves-hq' && subdomain === 'captain' && <CaptainWorkspacePage />}
          {branch === 'white-caves-hq' && subdomain === 'hunter' && <HunterPortalWorkspace />}
          {branch === 'white-caves-hq' &&
            subdomain !== 'captain' &&
            subdomain !== 'hunter' &&
            !(
              subdomain === 'md' &&
              (taskSlug === 'hub-tower' || taskSlug === 'hq' || taskSlug === 'tower')
            ) && <EmployeePortalView />}
        </Suspense>
      </div>
    </div>
  );
};

export const LegacyOntologyRedirect: FC = () => {
  const location = useLocation();
  const subdomain = resolveRoleSubdomain(
    typeof window !== 'undefined' ? window.location.hostname : 'localhost',
    location.search
  );
  const canonical = resolveLegacyFlatRoute(location.pathname, subdomain);

  if (canonical) {
    return <Navigate to={canonical} replace />;
  }

  return null;
};

export const renderOntologyRoutes = () => (
  <>
    <Route
      path="/aicc-sanctum/:actorId/:taskSlug/*"
      element={<BranchWorkspace branch="aicc-sanctum" />}
    />
    <Route
      path="/white-caves-hq/:actorId/:taskSlug/*"
      element={<BranchWorkspace branch="white-caves-hq" />}
    />
  </>
);

export const OntologyRouter: FC = () => {
  return (
    <Routes>
      <Route
        path="/aicc-sanctum/:actorId/:taskSlug/*"
        element={<BranchWorkspace branch="aicc-sanctum" />}
      />
      <Route
        path="/white-caves-hq/:actorId/:taskSlug/*"
        element={<BranchWorkspace branch="white-caves-hq" />}
      />
    </Routes>
  );
};
