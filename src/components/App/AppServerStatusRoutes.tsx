import React from 'react';
import { Navigate, Route } from 'react-router-dom';
import { CANONICAL_SUPERUSER_ROLE } from '../../utils/superUserAccess';
import { ServerStatusPage } from './App.pages';

export function renderServerStatusDevRoutes(
  renderProtectedTopNavPage: (
    page: React.ReactNode,
    title: string,
    allowedRoles?: string[]
  ) => React.ReactNode
): React.ReactNode {
  return (
    <>
      <Route
        path="/dashboard/server-status/tui-console/tui-campaigns/whatsapp-fleet"
        element={<Navigate to="/aicc-sanctum/linda/whatsapp-fleet" replace />}
      />
      <Route
        path="/dashboard/server-status/whatsapp-fleet"
        element={<Navigate to="/aicc-sanctum/linda/whatsapp-fleet" replace />}
      />
      <Route
        path="/dashboard/server-status/leads"
        element={renderProtectedTopNavPage(<ServerStatusPage />, 'Server Status — Leads', [
          CANONICAL_SUPERUSER_ROLE,
        ])}
      />
      <Route
        path="/dashboard/server-status/whatsapp-fleet/control-plane"
        element={<Navigate to="/aicc-sanctum/linda/whatsapp-fleet/control-plane" replace />}
      />
      <Route
        path="/dashboard/server-status/objects"
        element={<Navigate to="/dashboard/server-status/ontology/objects" replace />}
      />
      <Route path="/dashboard/server-status/*" element={<ServerStatusPage />} />
      <Route path="/server-status/*" element={<Navigate to="/dashboard/server-status" replace />} />
      <Route path="/status-server" element={<Navigate to="/dashboard/server-status" replace />} />
    </>
  );
}
