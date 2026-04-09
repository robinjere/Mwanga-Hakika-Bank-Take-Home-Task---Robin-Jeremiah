import api from '@/lib/axios';
import type { Transaction, TransferRequest, BulkTransferRequest, PagedResponse, TransactionType, TransactionStatus } from '@/types/transaction';

export interface TransferHistoryParams {
  page?: number;
  size?: number;
  type?: TransactionType | '';
  status?: TransactionStatus | '';
  from?: string;
  to?: string;
}

export async function createTransfer(
  data: TransferRequest,
  idempotencyKey: string,
): Promise<Transaction> {
  const res = await api.post<Transaction>('/transfers', data, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return res.data;
}

export async function getTransferHistory(
  params: TransferHistoryParams = {},
): Promise<PagedResponse<Transaction>> {
  const { page = 0, size = 20, type, status, from, to } = params;
  const query: Record<string, string | number> = { page, size };
  if (type) query.type = type;
  if (status) query.status = status;
  if (from) query.from = from;
  if (to) query.to = to;

  const res = await api.get<PagedResponse<Transaction>>('/transfers/history', {
    params: query,
  });
  return res.data;
}

export async function createBulkTransfer(
  data: BulkTransferRequest,
  idempotencyKey: string,
): Promise<void> {
  await api.post('/transfers/bulk', data, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
}
