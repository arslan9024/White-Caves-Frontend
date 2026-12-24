/**
 * @file ports.constants.ts
 * @description Typed wrapper over the canonical `ports.manifest.json` SSOT,
 * plus API endpoints and frontend routes (AEG-047 / TURING-SSOT-021).
 */

import portsManifest from '../../ports.manifest.json';

export const CANONICAL_PORTS = portsManifest.ports;
export const PORTS_MANIFEST_VERSION = portsManifest.version;

export const API_ENDPOINTS = {
  health: '/api/aegis/health',
  compliance: '/api/aegis/compliance',
  leads: '/api/leads',
  viewings: '/api/viewings',
  portalsXml: '/api/feeds/portals.xml',
  whatsappFleet: '/api/whatsapp/fleet',
} as const;

export const FRONTEND_ROUTES = {
  serverStatus: '/dashboard/server-status',
  whatsappFleet: '/dashboard/server-status/whatsapp-fleet',
  aiams: '/dashboard/aiams',
} as const;

export type ServiceKey = keyof typeof CANONICAL_PORTS;
export type CanonicalPort = (typeof CANONICAL_PORTS)[ServiceKey];
export type ApiEndpointPath = (typeof API_ENDPOINTS)[keyof typeof API_ENDPOINTS];
export type FrontendRoutePath = (typeof FRONTEND_ROUTES)[keyof typeof FRONTEND_ROUTES];
