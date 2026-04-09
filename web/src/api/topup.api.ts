import api from '@/lib/axios';
import type { SubmitTopUpRequest, TopUpApprovalResponse } from '@/types/topup';

export async function submitTopUpRequest(
  data: SubmitTopUpRequest,
  idempotencyKey: string,
): Promise<TopUpApprovalResponse> {
  const res = await api.post<TopUpApprovalResponse>('/top-up-requests', data, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return res.data;
}
