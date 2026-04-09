import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Layers, ArrowLeft, Info } from 'lucide-react';
import { toast } from 'sonner';

import { bulkTransferSchema, type BulkTransferFormData } from '@/schemas/transferSchemas';
import { useBulkTransfer } from '@/hooks/useTransactions';
import PageHeader from '@/components/common/PageHeader';
import ErrorMessage from '@/components/common/ErrorMessage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { AxiosError } from 'axios';

interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

export default function BulkTransferPage() {
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [queued, setQueued] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);

  const bulkTransfer = useBulkTransfer();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<BulkTransferFormData>({
    resolver: zodResolver(bulkTransferSchema),
  });

  const handleRateLimit = useCallback((retryAfter: string | undefined) => {
    const seconds = retryAfter ? parseInt(retryAfter, 10) : 60;
    setRateLimitSeconds(isNaN(seconds) ? 60 : seconds);

    const interval = setInterval(() => {
      setRateLimitSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const onSubmit = handleSubmit((data) => {
    bulkTransfer.mutate(
      {
        data: {
          receiverWalletId: data.receiverWalletId,
          amount: data.amount,
          note: data.note,
        },
        idempotencyKey,
      },
      {
        onSuccess: () => {
          setQueued(true);
          toast.success('Transfer queued for processing');
        },
        onError: (error) => {
          const axiosError = error as AxiosError<ProblemDetail>;
          const status = axiosError.response?.status;
          const body = axiosError.response?.data;

          if (status === 429) {
            const retryAfter = axiosError.response?.headers?.['retry-after'];
            handleRateLimit(retryAfter);
            return;
          }

          if (status === 409) {
            toast.info('This transfer was already queued');
            return;
          }

          if (body?.fieldErrors) {
            for (const [field, message] of Object.entries(body.fieldErrors)) {
              setError(field as keyof BulkTransferFormData, { message });
            }
            return;
          }

          if (body?.detail) {
            toast.error(body.detail);
            return;
          }

          toast.error('Failed to queue transfer. Please try again.');
        },
      },
    );
  });

  const handleReset = () => {
    setQueued(false);
    setIdempotencyKey(crypto.randomUUID());
    reset();
    bulkTransfer.reset();
  };

  return (
    <div>
      <PageHeader
        title="Bulk Transfer"
        description="Queue transfers for asynchronous processing via RabbitMQ"
      />

      {queued ? (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-100">Transfer Queued</CardTitle>
            <CardDescription>
              Your transfer has been accepted and queued for processing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Asynchronous Processing</AlertTitle>
              <AlertDescription>
                The transfer will be executed in the background. It may take a few moments to
                reflect in wallet balances and transaction history.
              </AlertDescription>
            </Alert>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={handleReset}>
                <ArrowLeft className="h-4 w-4 mr-1" />
                Queue Another
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => (window.location.href = '/admin/dashboard')}
              >
                Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-100">Queue Transfer</CardTitle>
            <CardDescription>
              Submit a transfer to be processed asynchronously. The transfer will return a 202
              Accepted response and execute in the background.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              {rateLimitSeconds > 0 && (
                <ErrorMessage
                  title="Rate Limit Reached"
                  message={`Please wait ${rateLimitSeconds} seconds before trying again.`}
                />
              )}

              <div className="space-y-2">
                <Label htmlFor="receiverWalletId">Receiver Wallet ID</Label>
                <Input
                  id="receiverWalletId"
                  placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                  aria-invalid={!!errors.receiverWalletId}
                  {...register('receiverWalletId')}
                />
                {errors.receiverWalletId && (
                  <p className="text-sm text-destructive">{errors.receiverWalletId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (TZS)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  aria-invalid={!!errors.amount}
                  {...register('amount', { valueAsNumber: true })}
                />
                {errors.amount && (
                  <p className="text-sm text-destructive">{errors.amount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="note">
                  Note <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="note"
                  placeholder="Transfer description"
                  maxLength={255}
                  aria-invalid={!!errors.note}
                  {...register('note')}
                />
                {errors.note && (
                  <p className="text-sm text-destructive">{errors.note.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={bulkTransfer.isPending || rateLimitSeconds > 0}
              >
                {bulkTransfer.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Queuing…
                  </>
                ) : (
                  <>
                    <Layers className="h-4 w-4 mr-2" />
                    Queue Transfer
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
