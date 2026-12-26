import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PROFILE_API_ROUTES } from './profileQueries.constants';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import type {
  AvatarUploadResponse,
  UpdateProfileDTO,
  UserProfile,
} from '../../../shared/contracts/profile.contract';

const PROFILE_ME_QUERY_KEY = ['profile', 'me'] as const;
const AUTH_SESSION_QUERY_KEY = ['auth', 'session'] as const;

export function useMyProfile() {
  return useQuery<UserProfile, Error>({
    queryKey: PROFILE_ME_QUERY_KEY,
    queryFn: () =>
      executeApiFetch<UserProfile>({
        url: PROFILE_API_ROUTES.ME,
        method: 'GET',
      }),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation<UserProfile, Error, UpdateProfileDTO>({
    mutationFn: dto =>
      executeApiFetch<UserProfile>({
        url: PROFILE_API_ROUTES.ME,
        method: 'PATCH',
        body: dto,
      }),
    onSuccess: updated => {
      queryClient.setQueryData(PROFILE_ME_QUERY_KEY, updated);
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    },
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation<AvatarUploadResponse, Error, File, { previous?: UserProfile }>({
    mutationFn: file => {
      const formData = new FormData();
      formData.append('avatar', file);
      return executeApiFetch<AvatarUploadResponse>({
        url: PROFILE_API_ROUTES.ME_AVATAR,
        method: 'POST',
        body: formData,
      });
    },
    onMutate: async file => {
      await queryClient.cancelQueries({ queryKey: PROFILE_ME_QUERY_KEY });
      const previous = queryClient.getQueryData<UserProfile>(PROFILE_ME_QUERY_KEY);
      if (previous) {
        queryClient.setQueryData<UserProfile>(PROFILE_ME_QUERY_KEY, {
          ...previous,
          avatarUrl: URL.createObjectURL(file),
        });
      }
      return { previous };
    },
    onError: (_err, _file, context) => {
      if (context?.previous) {
        queryClient.setQueryData(PROFILE_ME_QUERY_KEY, context.previous);
      }
    },
    onSuccess: data => {
      const current = queryClient.getQueryData<UserProfile>(PROFILE_ME_QUERY_KEY);
      if (current) {
        queryClient.setQueryData<UserProfile>(PROFILE_ME_QUERY_KEY, {
          ...current,
          avatarUrl: data.avatarUrl,
          updatedAt: data.updatedAt,
        });
      }
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    },
  });
}

export function useDeleteAvatar() {
  const queryClient = useQueryClient();
  return useMutation<{ avatarUrl: null; updatedAt: string }, Error, void>({
    mutationFn: () =>
      executeApiFetch<{ avatarUrl: null; updatedAt: string }>({
        url: PROFILE_API_ROUTES.ME_AVATAR,
        method: 'DELETE',
      }),
    onSuccess: data => {
      const current = queryClient.getQueryData<UserProfile>(PROFILE_ME_QUERY_KEY);
      if (current) {
        queryClient.setQueryData<UserProfile>(PROFILE_ME_QUERY_KEY, {
          ...current,
          avatarUrl: null,
          updatedAt: data.updatedAt,
        });
      }
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    },
  });
}
