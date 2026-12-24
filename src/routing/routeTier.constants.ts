export const MD_APEX_ROLE = 'MD' as const;
export const MD_APEX_ROLES = new Set([
  'MD',
  'MANAGING_DIRECTOR',
  'OWNER',
  'FOUNDER',
  'CEO',
  'ADMIN',
  'SUPERUSER',
]);
export const MD_APEX_ACTOR_ID = 'MD-01' as const;

export const APP_ORIGIN_ENV_KEYS = {
  web: 'VITE_WEB_APP_URL',
  frontend: 'VITE_FRONTEND_APP_URL',
} as const;

export const DEFAULT_APP_ORIGINS = {
  web:
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_WEB_APP_URL
      ? String(import.meta.env.VITE_WEB_APP_URL)
      : '',
  frontend:
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_FRONTEND_APP_URL
      ? String(import.meta.env.VITE_FRONTEND_APP_URL)
      : '',
} as const;
