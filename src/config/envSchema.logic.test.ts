import { describe, expect, it } from 'vitest';
import { validateEnv } from './envSchema.logic';

describe('envSchema.logic', () => {
  it('warns in dev when recommended variables are placeholders', () => {
    const res = validateEnv({
      MODE: 'development',
      PROD: false,
      VITE_API_URL: '/api',
      VITE_FIREBASE_API_KEY: 'your_firebase_api_key',
    });
    expect(res.valid).toBe(true);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it('fails in production when VITE_API_URL is missing', () => {
    const res = validateEnv({
      MODE: 'production',
      PROD: true,
    });
    expect(res.valid).toBe(false);
    expect(res.errors).toContain('Missing required environment variable: VITE_API_URL');
  });
});
