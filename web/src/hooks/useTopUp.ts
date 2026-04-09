import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as topupApi from '@/api/topup.api';
import type { SubmitTopUpRequest } from '@/types/topup';

export function useSubmitTopUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: SubmitTopUpRequest; idempotencyKey: string }) =>
      topupApi.submitTopUpRequest(data, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', 'me'] });
    },
  });
}
