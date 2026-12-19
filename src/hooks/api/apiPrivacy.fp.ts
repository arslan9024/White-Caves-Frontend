/**
 * @file apiPrivacy.fp.ts
 * @description AEG-043-P telemetry redaction and structured ApiError normalization.
 */

import type { ApiError } from './apiTypes.types';

const SENSITIVE_KEYS = new Set([
  'doornumber',
  'plotnumber',
  'sdnumber',
  'municipalityno',
  'dewapremiseno',
  'landlordphone',
  'landlordemail',
  'landlordcontact',
  'phone',
  'mobile',
  'whatsapp',
  'emiratesid',
  'passportnumber',
]);

const REDACTED = '[REDACTED_AEG043P]';

const PHONE_REGEX = /(\+?\d[\d\s\-()]{7,}\d)/g;

export function redactSensitiveString(input: string): string {
  return input
    .replace(PHONE_REGEX, REDACTED)
    .replace(
      /(doorNumber|plotNumber|sdNumber|municipalityNo|dewaPremiseNo)\s*[:=]\s*[^\s,;}"']+/gi,
      `$1=${REDACTED}`
    );
}

export function redactSensitivePayload<T>(value: T, depth = 0): T {
  if (depth > 6 || value === null || value === undefined) return value;
  if (typeof value === 'string') {
    return redactSensitiveString(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map(item => redactSensitivePayload(item, depth + 1)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) {
        out[k] = REDACTED;
      } else {
        out[k] = redactSensitivePayload(v, depth + 1);
      }
    }
    return out as T;
  }
  return value;
}

export function normalizeApiError(
  err: unknown,
  status = 0,
  traceId?: string,
  retryable = false
): ApiError {
  if (err && typeof err === 'object' && 'status' in err && 'code' in err && 'message' in err) {
    const existing = err as ApiError;
    return {
      ...existing,
      message: redactSensitiveString(String(existing.message)),
    };
  }

  const isNamedError = err instanceof Error || err instanceof DOMException;
  const rawMessage = isNamedError
    ? err.message
    : typeof err === 'string'
      ? err
      : 'Unexpected API error';

  const code =
    isNamedError && err.name === 'AbortError'
      ? 'ABORTED'
      : isNamedError && err.name === 'TimeoutError'
        ? 'TIMEOUT'
        : status >= 500
          ? 'SERVER_ERROR'
          : status === 429
            ? 'RATE_LIMITED'
            : status === 401
              ? 'UNAUTHORIZED'
              : status === 403
                ? 'FORBIDDEN'
                : status === 404
                  ? 'NOT_FOUND'
                  : status >= 400
                    ? 'CLIENT_ERROR'
                    : 'NETWORK_ERROR';

  return {
    status,
    code,
    message: redactSensitiveString(rawMessage),
    retryable,
    traceId,
  };
}
