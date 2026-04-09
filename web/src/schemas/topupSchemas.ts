import { z } from 'zod/v4';

export const topUpRequestSchema = z.object({
  amount: z
    .number({ error: 'Amount is required' })
    .min(1, 'Minimum amount is TZS 1')
    .max(50_000_000, 'Maximum amount is TZS 50,000,000'),
  referenceNote: z.string().max(500).optional(),
});

export type TopUpRequestFormData = z.infer<typeof topUpRequestSchema>;

export const rejectReasonSchema = z.object({
  rejectionReason: z.string().min(1, 'Rejection reason is required').max(500),
});

export type RejectReasonFormData = z.infer<typeof rejectReasonSchema>;
