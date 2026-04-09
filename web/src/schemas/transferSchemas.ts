import { z } from 'zod/v4';

export const transferSchema = z.object({
  receiverEmail: z.string().email('Invalid recipient email'),
  amount: z
    .number({ error: 'Amount is required' })
    .min(0.01, 'Minimum amount is 0.01')
    .max(50_000_000, 'Maximum amount is 50,000,000'),
  description: z.string().max(255).optional(),
});

export type TransferFormData = z.infer<typeof transferSchema>;

export const bulkTransferSchema = z.object({
  transfers: z.array(transferSchema).min(1, 'At least one transfer required'),
});

export type BulkTransferFormData = z.infer<typeof bulkTransferSchema>;
