import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import * as adminApi from '@/api/admin.api';

export function useWallets(params: { page?: number; size?: number; search?: string } = {}) {
  return useQuery({
    queryKey: ['admin', 'wallets', params],
    queryFn: () => adminApi.getWallets(params),
    placeholderData: keepPreviousData,
  });
}

export function useWalletsCount() {
  return useQuery({
    queryKey: ['admin', 'wallets', 'count'],
    queryFn: () => adminApi.getWallets({ page: 0, size: 1 }),
    select: (data) => data.totalElements,
  });
}

export function useWalletById(id: string) {
  return useQuery({
    queryKey: ['admin', 'wallets', id],
    queryFn: () => adminApi.getWalletById(id),
    enabled: !!id,
  });
}

export function useWalletTransactions(walletId: string, params: { page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ['admin', 'wallets', walletId, 'transactions', params],
    queryFn: () => adminApi.getWalletTransactions(walletId, params),
    enabled: !!walletId,
    placeholderData: keepPreviousData,
  });
}

export function useAdminTopUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ walletId, amount, idempotencyKey }: { walletId: string; amount: number; idempotencyKey: string }) =>
      adminApi.topUpWallet(walletId, amount, idempotencyKey),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'wallets', variables.walletId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'wallets', variables.walletId, 'transactions'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'wallets', 'count'] });
    },
  });
}

export function usePendingTopUpsCount() {
  return useQuery({
    queryKey: ['admin', 'top-up-requests', 'pending', 'count'],
    queryFn: () => adminApi.getTopUpRequests({ page: 0, size: 1, status: 'PENDING' }),
    select: (data) => data.totalElements,
    refetchInterval: 60_000,
  });
}

export function useTopUpRequests(params: { page?: number; size?: number; status?: string } = {}) {
  return useQuery({
    queryKey: ['admin', 'top-up-requests', params],
    queryFn: () => adminApi.getTopUpRequests(params),
    placeholderData: keepPreviousData,
  });
}

export function useApproveTopUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ requestId, idempotencyKey }: { requestId: string; idempotencyKey: string }) =>
      adminApi.approveTopUpRequest(requestId, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'top-up-requests'] });
    },
  });
}

export function useRejectTopUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ requestId, rejectionReason, idempotencyKey }: { requestId: string; rejectionReason: string; idempotencyKey: string }) =>
      adminApi.rejectTopUpRequest(requestId, rejectionReason, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'top-up-requests'] });
    },
  });
}

export function useHealthStatus() {
  return useQuery({
    queryKey: ['admin', 'health'],
    queryFn: adminApi.getHealthStatus,
    refetchInterval: 60_000,
    retry: 1,
  });
}
