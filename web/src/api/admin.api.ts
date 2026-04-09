import api from '@/lib/axios';
import type { Wallet } from '@/types/wallet';
import type { TopUpApprovalResponse } from '@/types/topup';
import type { PagedResponse, Transaction } from '@/types/transaction';

export async function getWallets(
  params: { page?: number; size?: number; search?: string } = {},
): Promise<PagedResponse<Wallet>> {
  const { page = 0, size = 20, search } = params;
  const query: Record<string, string | number> = { page, size };
  if (search) query.search = search;
  const res = await api.get<PagedResponse<Wallet>>('/wallets', {
    params: query,
  });
  return res.data;
}

export async function getWalletById(id: string): Promise<Wallet> {
  const res = await api.get<Wallet>(`/wallets/${id}`);
  return res.data;
}

export async function topUpWallet(
  walletId: string,
  amount: number,
  idempotencyKey: string,
): Promise<Wallet> {
  const res = await api.post<Wallet>(
    `/wallets/${walletId}/top-up`,
    { amount },
    { headers: { 'Idempotency-Key': idempotencyKey } },
  );
  return res.data;
}

export async function getWalletTransactions(
  walletId: string,
  params: { page?: number; size?: number } = {},
): Promise<PagedResponse<Transaction>> {
  const { page = 0, size = 20 } = params;
  const res = await api.get<PagedResponse<Transaction>>(`/wallets/${walletId}/transactions`, {
    params: { page, size },
  });
  return res.data;
}

export async function getTopUpRequests(
  params: { page?: number; size?: number; status?: string } = {},
): Promise<PagedResponse<TopUpApprovalResponse>> {
  const { page = 0, size = 20, status } = params;
  const query: Record<string, string | number> = { page, size };
  if (status) query.status = status;
  const res = await api.get<PagedResponse<TopUpApprovalResponse>>('/top-up-requests', {
    params: query,
  });
  return res.data;
}

export async function approveTopUpRequest(
  requestId: string,
  idempotencyKey: string,
): Promise<TopUpApprovalResponse> {
  const res = await api.post<TopUpApprovalResponse>(
    `/top-up-requests/${requestId}/approve`,
    null,
    { headers: { 'Idempotency-Key': idempotencyKey } },
  );
  return res.data;
}

export async function rejectTopUpRequest(
  requestId: string,
  rejectionReason: string,
  idempotencyKey: string,
): Promise<TopUpApprovalResponse> {
  const res = await api.post<TopUpApprovalResponse>(
    `/top-up-requests/${requestId}/reject`,
    { rejectionReason },
    { headers: { 'Idempotency-Key': idempotencyKey } },
  );
  return res.data;
}

export interface HealthStatus {
  status: string;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const res = await api.get<HealthStatus>('/actuator/health', {
    baseURL: import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') ?? '',
  });
  return res.data;
}
