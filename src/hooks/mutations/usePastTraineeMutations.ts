import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pastTraineePortalApi } from '@/lib/api/pastTrainee.api';
import { PAST_TRAINEE_QUERY_KEYS } from '../queries/usePastTraineeQueries';

export function usePastTraineeLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      pastTraineePortalApi.login(email, password),
    onSuccess: (data) => {
      queryClient.setQueryData(PAST_TRAINEE_QUERY_KEYS.me, data.trainee);
    },
  });
}

export function useUploadPastTraineePassportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => pastTraineePortalApi.uploadMyPassport(file),
    onSuccess: (data) => {
      queryClient.setQueryData(PAST_TRAINEE_QUERY_KEYS.me, data.trainee);
    },
  });
}

export function useDownloadPastTraineePdfMutation() {
  return useMutation({
    mutationFn: () => pastTraineePortalApi.downloadMyPdf(),
  });
}
