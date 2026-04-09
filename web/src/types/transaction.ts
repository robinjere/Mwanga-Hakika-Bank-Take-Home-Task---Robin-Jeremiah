export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'FAILED' | 'REVERSED';
export type TransactionType = 'CREDIT' | 'DEBIT';

export interface Transaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceId: string;
  idempotencyKey: string;
  status: TransactionStatus;
  description?: string;
  createdAt: string;
}

export interface TransferRequest {
  receiverEmail: string;
  amount: number;
  description?: string;
}

export interface BulkTransferRequest {
  receiverWalletId: string;
  amount: number;
  note?: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
