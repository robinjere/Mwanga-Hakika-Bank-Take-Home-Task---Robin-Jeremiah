import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import * as transferApi from '@/api/transfer.api';
import type { TransferHistoryParams } from '@/api/transfer.api';
import type { TransferRequest, BulkTransferRequest } from '@/types/transaction';

export function useTransferHistory(params: TransferHistoryParams = {}) {
  return useQuery({
    queryKey: ['transfers', 'history', params],
    queryFn: () => transferApi.getTransferHistory(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: TransferRequest; idempotencyKey: string }) =>
      transferApi.createTransfer(data, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      queryClient.invalidateQueries({ queryKey: ['wallet', 'me'] });
    },
  });
}

export function useBulkTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkTransferRequest; idempotencyKey: string }) =>
      transferApi.createBulkTransfer(data, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'wallets'] });
    },
  });
}
