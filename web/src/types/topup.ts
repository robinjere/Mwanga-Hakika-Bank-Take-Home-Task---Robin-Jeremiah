export type TopUpStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface TopUpApprovalResponse {
  id: string;
  walletId: string;
  amount: number;
  referenceNote?: string;
  status: TopUpStatus;
  rejectionReason?: string;
  resolvedBy?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface SubmitTopUpRequest {
  amount: number;
  referenceNote?: string;
}
