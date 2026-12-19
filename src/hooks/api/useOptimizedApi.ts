/**
 * @file useOptimizedApi.ts
 * @description Stateful React hook & prefetchApi utility coordinating SWR cache, dedupe, retries, and optimistic mutations.
 */

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AuthSessionContext } from '../../context/AuthSessionContext';
import { buildApiCacheKey } from './apiCacheKey.fp';
import {
  DEFAULT_GC_TIME_MS,
  DEFAULT_STALE_TIME_MS,
  getCacheEntry,
  invalidateApiCache,
  invalidateApiCacheByTags,
  isCacheEntryStale,
  setCacheEntry,
  subscribeCacheInvalidation,
} from './apiCacheStore.fp';
import { enqueuePriorityRequest, getOrCreateInFlight } from './apiDedupeRegistry.fp';
import { executeApiFetch, shallowEqualJson } from './apiFetchCore.fp';
import { normalizeApiError } from './apiPrivacy.fp';
import type {
  ApiError,
  UseOptimizedApiOptions,
  UseOptimizedApiResult,
  UserRoleScope,
} from './apiTypes.types';

const FOCUS_THROTTLE_MS = 10_000;

export async function prefetchApi<T = unknown>(
  url: string,
  options?: UseOptimizedApiOptions<T> & { roleScope?: UserRoleScope }
): Promise<T | undefined> {
  const method = options?.method ?? 'GET';
  const cacheKey = buildApiCacheKey(method, url, options?.params, options?.roleScope);
  const existing = getCacheEntry<T>(cacheKey);
  if (existing && !isCacheEntryStale(existing)) {
    return existing.data;
  }

  return getOrCreateInFlight(cacheKey, () =>
    enqueuePriorityRequest(options?.priority ?? 'low', async () => {
      const data = await executeApiFetch<T>({
        url,
        method,
        params: options?.params,
        headers: options?.headers,
        timeoutMs: options?.timeoutMs,
        maxRetries: options?.maxRetries,
        responseType: options?.responseType,
        validate: options?.validate,
        onUnauthorized: options?.onUnauthorized,
      });
      setCacheEntry(cacheKey, data, {
        staleTime: options?.staleTime ?? DEFAULT_STALE_TIME_MS,
        gcTime: options?.gcTime ?? DEFAULT_GC_TIME_MS,
        tags: options?.tags,
      });
      return data;
    })
  );
}

export function useOptimizedApi<T = unknown, TPayload = unknown, TSelected = T>(
  url: string | null,
  options: UseOptimizedApiOptions<T, TPayload, TSelected> = {}
): UseOptimizedApiResult<TSelected, TPayload> {
  const auth = useContext(AuthSessionContext);
  const method = options.method ?? 'GET';
  const isQuery = method === 'GET';
  const enabled = (options.enabled ?? true) && Boolean(url);

  const roleScope = useMemo<UserRoleScope>(
    () => ({ userId: auth?.user?.id ?? null, role: auth?.user?.role ?? null }),
    [auth?.user?.id, auth?.user?.role]
  );

  const cacheKey = useMemo(
    () => (url ? buildApiCacheKey(method, url, options.params, roleScope) : ''),
    [method, url, options.params, roleScope]
  );

  const initialEntry = isQuery && cacheKey ? getCacheEntry<T>(cacheKey) : undefined;
  const [rawData, setRawData] = useState<T | undefined>(() => initialEntry?.data);
  const [error, setError] = useState<ApiError | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isQuery && enabled && !initialEntry);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(() =>
    initialEntry ? isCacheEntryStale(initialEntry) : false
  );

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const lastFocusFetchRef = useRef(0);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const runFetch = useCallback(
    async (
      overridePayload?: TPayload,
      overrideOpts?: Partial<UseOptimizedApiOptions<unknown, TPayload, TSelected>>,
      forceNetwork = false
    ): Promise<TSelected | undefined> => {
      if (!url) return undefined;
      const opts = { ...optionsRef.current, ...overrideOpts };
      const activeMethod = opts.method ?? method;
      const activeKey = buildApiCacheKey(activeMethod, url, opts.params, roleScope);

      if (activeMethod === 'GET' && !forceNetwork) {
        const cached = getCacheEntry<T>(activeKey);
        if (cached) {
          if (mountedRef.current) {
            setRawData(prev => (shallowEqualJson(prev, cached.data) ? prev : cached.data));
            setIsStale(isCacheEntryStale(cached));
            setIsLoading(false);
          }
          if (!isCacheEntryStale(cached)) {
            return opts.select ? opts.select(cached.data) : (cached.data as unknown as TSelected);
          }
        }
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (mountedRef.current) {
        setIsFetching(true);
        if (rawData === undefined && !opts.keepPreviousData) {
          setIsLoading(true);
        }
      }

      const previousSnapshot = rawData;
      if (activeMethod !== 'GET' && opts.optimisticUpdate && overridePayload !== undefined) {
        const optimistic = opts.optimisticUpdate(previousSnapshot, overridePayload);
        if (mountedRef.current) setRawData(optimistic as T);
      }

      try {
        const exec = () =>
          enqueuePriorityRequest(opts.priority ?? 'normal', () =>
            executeApiFetch<T>({
              url,
              method: activeMethod,
              params: opts.params,
              body: overridePayload !== undefined ? overridePayload : opts.body,
              headers: opts.headers,
              timeoutMs: opts.timeoutMs,
              maxRetries: opts.maxRetries,
              idempotencyKey: opts.idempotencyKey,
              responseType: opts.responseType,
              validate: opts.validate as ((raw: unknown) => T) | undefined,
              signal: controller.signal,
              onUnauthorized: opts.onUnauthorized,
            })
          );

        const result =
          activeMethod === 'GET' ? await getOrCreateInFlight(activeKey, exec) : await exec();

        if (activeMethod === 'GET') {
          setCacheEntry(activeKey, result, {
            staleTime: opts.staleTime ?? DEFAULT_STALE_TIME_MS,
            gcTime: opts.gcTime ?? DEFAULT_GC_TIME_MS,
            tags: opts.tags,
          });
        } else if (opts.invalidatesTags?.length) {
          invalidateApiCacheByTags(opts.invalidatesTags);
        }

        if (mountedRef.current && !controller.signal.aborted) {
          setRawData(prev => (shallowEqualJson(prev, result) ? prev : result));
          setError(null);
          setIsStale(false);
          setIsLoading(false);
          setIsFetching(false);
          opts.onSuccess?.(result);
        }

        return opts.select ? opts.select(result) : (result as unknown as TSelected);
      } catch (err) {
        if (controller.signal.aborted) return undefined;
        const isAbortErr =
          (err instanceof DOMException && err.name === 'AbortError') ||
          (err instanceof Error && err.name === 'AbortError') ||
          (typeof err === 'object' &&
            err !== null &&
            'code' in err &&
            (err as { code?: unknown }).code === 'ABORTED');
        if (isAbortErr) {
          if (activeMethod === 'GET' && !forceNetwork && mountedRef.current) {
            return runFetch(overridePayload, overrideOpts, true);
          }
          return undefined;
        }
        const normalized = normalizeApiError(err);
        if (mountedRef.current) {
          if (activeMethod !== 'GET' && opts.optimisticUpdate) {
            setRawData(previousSnapshot);
          }
          setError(normalized);
          setIsLoading(false);
          setIsFetching(false);
          opts.onError?.(normalized);
        }
        return undefined;
      }
    },
    [url, method, roleScope, rawData]
  );

  useEffect(() => {
    if (!isQuery || !enabled) return;
    const delay = options.debounceMs ?? 0;
    if (delay > 0) {
      const timer = setTimeout(() => {
        void runFetch();
      }, delay);
      return () => clearTimeout(timer);
    }
    void runFetch();
    return undefined;
  }, [isQuery, enabled, cacheKey, options.debounceMs, runFetch]);

  useEffect(() => {
    if (!isQuery || !enabled || !options.pollIntervalMs) return;
    const id = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        void runFetch(undefined, undefined, true);
      }
    }, options.pollIntervalMs);
    return () => clearInterval(id);
  }, [isQuery, enabled, options.pollIntervalMs, runFetch]);

  useEffect(() => {
    if (!isQuery || !enabled || !options.revalidateOnFocus || typeof window === 'undefined') return;
    const onFocus = () => {
      const now = Date.now();
      if (now - lastFocusFetchRef.current >= FOCUS_THROTTLE_MS) {
        lastFocusFetchRef.current = now;
        void runFetch(undefined, undefined, true);
      }
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [isQuery, enabled, options.revalidateOnFocus, runFetch]);

  useEffect(() => {
    if (!isQuery || !enabled) return;
    return subscribeCacheInvalidation(keyOrTag => {
      if (
        keyOrTag === '*' ||
        keyOrTag === cacheKey ||
        optionsRef.current.tags?.includes(keyOrTag) ||
        cacheKey.includes(keyOrTag)
      ) {
        void runFetch(undefined, undefined, true);
      }
    });
  }, [isQuery, enabled, cacheKey, runFetch]);

  const refetch = useCallback(() => runFetch(undefined, undefined, true), [runFetch]);
  const execute = useCallback(
    (
      payload?: TPayload,
      overrideOpts?: Partial<UseOptimizedApiOptions<unknown, TPayload, TSelected>>
    ) => runFetch(payload, overrideOpts, true),
    [runFetch]
  );
  const invalidate = useCallback(
    (prefixOrTag?: string) => {
      invalidateApiCache(prefixOrTag ?? cacheKey);
    },
    [cacheKey]
  );

  const selectedData = useMemo(() => {
    if (rawData === undefined) return undefined;
    return options.select ? options.select(rawData) : (rawData as unknown as TSelected);
  }, [rawData, options]);

  return {
    data: selectedData,
    error,
    isLoading,
    isFetching,
    isStale,
    refetch,
    execute,
    invalidate,
  };
}
