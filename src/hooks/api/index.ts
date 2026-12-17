/**
 * @file index.ts
 * @description Barrel export for useOptimizedApi and pure functional API helpers.
 */

export { useOptimizedApi, prefetchApi } from './useOptimizedApi';
export { invalidateApiCache, invalidateApiCacheByTags, clearApiCache } from './apiCacheStore.fp';
export { buildApiCacheKey, normalizeApiUrl, serializeQueryParams } from './apiCacheKey.fp';
export { redactSensitivePayload, redactSensitiveString, normalizeApiError } from './apiPrivacy.fp';
export type {
  ApiError,
  HttpMethod,
  RequestPriority,
  ResponseType,
  UseOptimizedApiOptions,
  UseOptimizedApiResult,
  UserRoleScope,
} from './apiTypes.types';
