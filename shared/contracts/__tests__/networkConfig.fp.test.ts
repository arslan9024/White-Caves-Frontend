import { describe, expect, it } from 'vitest';
import { API_ENDPOINTS, CANONICAL_PORTS } from '../ports.constants';
import {
  buildApiEndpointUrl,
  buildLocalOrigin,
  getAllowedLocalOrigins,
  resolveApiBaseUrl,
  resolveServicePort,
} from '../networkConfig.fp';

describe('networkConfig.fp', () => {
  it('resolves canonical ports with safe fallback for invalid env values', () => {
    expect(resolveServicePort('server')).toBe(CANONICAL_PORTS.server);
    expect(resolveServicePort('frontend')).toBe(CANONICAL_PORTS.frontend);
    expect(resolveServicePort('server', '5050')).toBe(5050);
    expect(resolveServicePort('server', 'invalid')).toBe(CANONICAL_PORTS.server);
    expect(resolveServicePort('server', '70000')).toBe(CANONICAL_PORTS.server);
  });

  it('builds local origin from canonical ports', () => {
    expect(buildLocalOrigin('server')).toBe('http://localhost:5000');
    expect(buildLocalOrigin('frontend')).toBe('http://localhost:3000');
    expect(buildLocalOrigin('server', '5009')).toBe('http://localhost:5009');
  });

  it('deduplicates /api prefix in buildApiEndpointUrl', () => {
    expect(resolveApiBaseUrl(undefined)).toBe('/api');
    expect(buildApiEndpointUrl(API_ENDPOINTS.health, '/api')).toBe('/api/aegis/health');
    expect(buildApiEndpointUrl(API_ENDPOINTS.health, 'http://localhost:5000/api')).toBe(
      'http://localhost:5000/api/aegis/health'
    );
    expect(buildApiEndpointUrl(API_ENDPOINTS.health, 'http://localhost:5000')).toBe(
      'http://localhost:5000/api/aegis/health'
    );
  });

  it('derives allowed local CORS origins strictly from CANONICAL_PORTS', () => {
    expect(getAllowedLocalOrigins()).toEqual([
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
    ]);
  });
});
