import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send, Copy, Check, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

import { transferSchema, type TransferFormData } from '@/schemas/transferSchemas';
import { useCreateTransfer } from '@/hooks/useTransactions';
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
import ErrorMessage from '@/components/common/ErrorMessage';
import { formatCurrency } from '@/lib/utils';
import type { Transaction } from '@/types/transaction';
import type { AxiosError } from 'axios';

interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

export default function TransferForm() {
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [result, setResult] = useState<Transaction | null>(null);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  const createTransfer = useCreateTransfer();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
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
    createTransfer.mutate(
      {
        data: {
          receiverEmail: data.receiverEmail,
          amount: data.amount,
          description: data.description,
        },
        idempotencyKey,
      },
      {
        onSuccess: (txn) => {
          setResult(txn);
          toast.success('Transfer sent successfully');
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
            toast.info('This transfer was already processed');
            return;
          }

          if (body?.fieldErrors) {
            for (const [field, message] of Object.entries(body.fieldErrors)) {
              setError(field as keyof TransferFormData, { message });
            }
            return;
          }

          if (status === 422 && body?.detail) {
            setError('amount', { message: body.detail });
            return;
          }

          toast.error(body?.detail || 'Transfer failed. Please try again.');
        },
      },
    );
  });

  const handleReset = () => {
    setResult(null);
    setIdempotencyKey(crypto.randomUUID());
    reset();
    createTransfer.reset();
  };

  const copyReference = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (result) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-100">Transfer Sent</CardTitle>
          <CardDescription>Your transfer has been submitted successfully.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Reference ID</span>
              <button
                type="button"
                onClick={() => copyReference(result.referenceId)}
                className="flex items-center gap-1.5 font-mono text-sm text-foreground hover:text-zinc-300 transition-colors"
              >
                {result.referenceId}
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-green-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Amount</span>
              <span className="text-sm font-medium text-foreground">
                {formatCurrency(result.amount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <span className="text-sm font-medium text-zinc-100">{result.status}</span>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={handleReset}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              New Transfer
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => (window.location.href = '/dashboard')}
            >
              Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-lg text-zinc-100">Send Money</CardTitle>
        <CardDescription>Transfer funds to another wallet by recipient email.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {rateLimitSeconds > 0 && (
            <ErrorMessage
              title="Rate Limit Reached"
              message={`Too many transfers. Please wait ${rateLimitSeconds} seconds before trying again.`}
            />
          )}

          <div className="space-y-2">
            <Label htmlFor="receiverEmail">Recipient Email</Label>
            <Input
              id="receiverEmail"
              type="email"
              placeholder="recipient@example.com"
              aria-invalid={!!errors.receiverEmail}
              {...register('receiverEmail')}
            />
            {errors.receiverEmail && (
              <p className="text-sm text-destructive">{errors.receiverEmail.message}</p>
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
            <p className="text-xs text-muted-foreground">Min 0.01 · Max 50,000,000</p>
            {errors.amount && (
              <p className="text-sm text-destructive">{errors.amount.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Note <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              id="description"
              type="text"
              placeholder="What's this for?"
              maxLength={255}
              aria-invalid={!!errors.description}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createTransfer.isPending || rateLimitSeconds > 0}
          >
            {createTransfer.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-1" />
            )}
            {createTransfer.isPending ? 'Sending...' : 'Send Money'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
