import { useQuery } from '@tanstack/react-query';
import { pastTraineePortalApi } from '@/lib/api/pastTrainee.api';

export const PAST_TRAINEE_QUERY_KEYS = {
  me: ['past-trainee', 'me'] as const,
};

export function usePastTraineeMeQuery() {
  return useQuery({
    queryKey: PAST_TRAINEE_QUERY_KEYS.me,
    queryFn: pastTraineePortalApi.getMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
