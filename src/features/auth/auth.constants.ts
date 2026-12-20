/**
 * auth.constants.ts — Single Source of Truth Constants for Auth Feature (AEG-042)
 */

export const AUTH_API_ROUTES = {
  LINKEDIN_INIT: '/api/auth/linkedin/init',
  UAEPASS_INITIATE: '/api/auth/uaepass/initiate',
} as const;

export const AUTH_TIMING = {
  BIOMETRIC_DISMISS_DELAY_MS: 1500,
  OTP_TICK_INTERVAL_MS: 1000,
  UAEPASS_DEEPLINK_FALLBACK_MS: 2000,
} as const;
