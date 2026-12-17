/**
 * @file apiTypes.types.ts
 * @description Canonical TypeScript contracts for useOptimizedApi (AEG-042, AEG-046).
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RequestPriority = 'high' | 'normal' | 'low';

export type ResponseType = 'json' | 'blob' | 'text';

export interface UserRoleScope {
  readonly userId?: string | null;
  readonly role?: string | null;
}

export interface ApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly retryable: boolean;
  readonly traceId?: string;
}

export interface UseOptimizedApiOptions<T = unknown, TPayload = unknown, TSelected = T> {
  readonly method?: HttpMethod;
  readonly params?: Record<string, string | number | boolean | null | undefined>;
  readonly body?: TPayload;
  readonly headers?: Record<string, string>;
  readonly staleTime?: number;
  readonly gcTime?: number;
  readonly timeoutMs?: number;
  readonly maxRetries?: number;
  readonly enabled?: boolean;
  readonly keepPreviousData?: boolean;
  readonly debounceMs?: number;
  readonly pollIntervalMs?: number;
  readonly revalidateOnFocus?: boolean;
  readonly tags?: readonly string[];
  readonly invalidatesTags?: readonly string[];
  readonly idempotencyKey?: string | boolean;
  readonly priority?: RequestPriority;
  readonly responseType?: ResponseType;
  readonly validate?: (raw: unknown) => T;
  readonly select?: (data: T) => TSelected;
  readonly optimisticUpdate?: (currentData: T | undefined, variables: TPayload) => T;
  readonly onSuccess?: (data: T) => void;
  readonly onError?: (error: ApiError) => void;
  readonly onUnauthorized?: () => Promise<boolean> | void;
}

export interface UseOptimizedApiResult<TSelected = unknown, TPayload = unknown> {
  readonly data: TSelected | undefined;
  readonly error: ApiError | null;
  readonly isLoading: boolean;
  readonly isFetching: boolean;
  readonly isStale: boolean;
  readonly refetch: () => Promise<TSelected | undefined>;
  readonly execute: (
    payload?: TPayload,
    overrideOptions?: Partial<UseOptimizedApiOptions<unknown, TPayload, TSelected>>
  ) => Promise<TSelected | undefined>;
  readonly invalidate: (prefixOrTag?: string) => void;
}
