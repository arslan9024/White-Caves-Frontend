import { describe, it, expect, vi, afterEach } from 'vitest';

describe('getApiUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('collapses duplicate /api prefix when VITE_API_URL is /api', async () => {
    vi.stubEnv('VITE_API_URL', '/api');
    const { getApiUrl } = await import('./constants');

    expect(getApiUrl('/api/aegis/health')).toBe('/api/aegis/health');
    expect(getApiUrl('/aegis/health')).toBe('/api/aegis/health');
    expect(getApiUrl('aegis/health')).toBe('/api/aegis/health');
    expect(getApiUrl('/api')).toBe('/api');
    expect(getApiUrl('')).toBe('/api');
  });

  it('collapses duplicate /api prefix when VITE_API_URL is http://127.0.0.1:5000', async () => {
    vi.stubEnv('VITE_API_URL', 'http://127.0.0.1:5000');
    const { getApiUrl } = await import('./constants');

    expect(getApiUrl('/api/aegis/health')).toBe('http://127.0.0.1:5000/api/aegis/health');
    expect(getApiUrl('/aegis/health')).toBe('http://127.0.0.1:5000/api/aegis/health');
    expect(getApiUrl('aegis/health')).toBe('http://127.0.0.1:5000/api/aegis/health');
    expect(getApiUrl('')).toBe('http://127.0.0.1:5000/api');
  });
});
