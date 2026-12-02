export interface EnvValidationResult {
  valid: boolean;
  warnings: string[];
  errors: string[];
}

const REQUIRED_IN_PROD = ['VITE_API_URL'] as const;
const RECOMMENDED_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_WHATSAPP_NUMBER',
  'VITE_APP_URL',
] as const;

export function validateEnv(
  env: Record<string, unknown> = import.meta.env as Record<string, unknown>
): EnvValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];
  const isProd = env.PROD === true || env.MODE === 'production';

  for (const key of REQUIRED_IN_PROD) {
    const val = env[key];
    if (typeof val !== 'string' || val.trim().length === 0) {
      if (isProd) {
        errors.push(`Missing required environment variable: ${key}`);
      } else {
        warnings.push(`Missing recommended environment variable: ${key}`);
      }
    }
  }

  for (const key of RECOMMENDED_KEYS) {
    const val = env[key];
    if (typeof val !== 'string' || val.trim().length === 0 || val.startsWith('your_')) {
      warnings.push(`Unconfigured or placeholder environment variable: ${key}`);
    }
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
  };
}
