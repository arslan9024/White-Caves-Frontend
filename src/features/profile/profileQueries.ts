import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type {
  AvatarUploadResponse,
  UpdateProfileDTO,
  UserProfile,
} from '../../../shared/contracts/profile.contract';

export const PROFILE_ME_QUERY_KEY = ['profile', 'me'] as const;

interface ProfileStoreState {
  data: UserProfile | undefined;
  isLoading: boolean;
  error: Error | null;
}

let storeState: ProfileStoreState = {
  data: undefined,
  isLoading: false,
  error: null,
};

const listeners = new Set<() => void>();

function setStoreState(next: Partial<ProfileStoreState>) {
  storeState = { ...storeState, ...next };
  listeners.forEach(l => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: 'include', ...init });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function useMyProfile() {
  const state = useSyncExternalStore(subscribe, () => storeState);

  useEffect(() => {
    if (storeState.data || storeState.isLoading) return;
    setStoreState({ isLoading: true, error: null });
    fetchJson<UserProfile>('/api/profile/me')
      .then(data => setStoreState({ data, isLoading: false }))
      .catch((err: unknown) =>
        setStoreState({
          error: err instanceof Error ? err : new Error(String(err)),
          isLoading: false,
        })
      );
  }, []);

  return state;
}

export function useUpdateProfile() {
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    async (
      dto: UpdateProfileDTO,
      opts?: { onSuccess?: (data: UserProfile) => void; onError?: (err: Error) => void }
    ) => {
      setIsPending(true);
      try {
        const updated = await fetchJson<UserProfile>('/api/profile/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dto),
        });
        setStoreState({ data: updated });
        opts?.onSuccess?.(updated);
      } catch (err: unknown) {
        opts?.onError?.(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsPending(false);
      }
    },
    []
  );

  return { mutate, isPending };
}

export function useUploadAvatar() {
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    async (
      file: File,
      opts?: { onSuccess?: (data: AvatarUploadResponse) => void; onError?: (err: Error) => void }
    ) => {
      setIsPending(true);
      const previous = storeState.data;
      if (previous) {
        setStoreState({ data: { ...previous, avatarUrl: URL.createObjectURL(file) } });
      }
      try {
        const formData = new FormData();
        formData.append('avatar', file);
        const data = await fetchJson<AvatarUploadResponse>('/api/profile/me/avatar', {
          method: 'POST',
          body: formData,
        });
        if (storeState.data) {
          setStoreState({
            data: { ...storeState.data, avatarUrl: data.avatarUrl, updatedAt: data.updatedAt },
          });
        }
        opts?.onSuccess?.(data);
      } catch (err: unknown) {
        if (previous) setStoreState({ data: previous });
        opts?.onError?.(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsPending(false);
      }
    },
    []
  );

  return { mutate, isPending };
}

export function useDeleteAvatar() {
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    async (
      _arg?: undefined,
      opts?: {
        onSuccess?: (data: { avatarUrl: null; updatedAt: string }) => void;
        onError?: (err: Error) => void;
      }
    ) => {
      setIsPending(true);
      try {
        const data = await fetchJson<{ avatarUrl: null; updatedAt: string }>(
          '/api/profile/me/avatar',
          { method: 'DELETE' }
        );
        if (storeState.data) {
          setStoreState({
            data: { ...storeState.data, avatarUrl: null, updatedAt: data.updatedAt },
          });
        }
        opts?.onSuccess?.(data);
      } catch (err: unknown) {
        opts?.onError?.(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsPending(false);
      }
    },
    []
  );

  return { mutate, isPending };
}
