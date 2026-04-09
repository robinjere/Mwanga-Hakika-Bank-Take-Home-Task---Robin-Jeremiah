import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowLeft, Copy, Check, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';

import { topUpRequestSchema, type TopUpRequestFormData } from '@/schemas/topupSchemas';
import { useSubmitTopUp } from '@/hooks/useTopUp';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import StatusBadge from '@/components/common/StatusBadge';
import { formatCurrency } from '@/lib/utils';
import type { TopUpApprovalResponse } from '@/types/topup';
import type { AxiosError } from 'axios';

interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

export default function TopUpRequestForm() {
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [result, setResult] = useState<TopUpApprovalResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const submitTopUp = useSubmitTopUp();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<TopUpRequestFormData>({
    resolver: zodResolver(topUpRequestSchema),
  });

  const onSubmit = handleSubmit((data) => {
    submitTopUp.mutate(
      {
        data: {
          amount: data.amount,
          referenceNote: data.referenceNote,
        },
        idempotencyKey,
      },
      {
        onSuccess: (response) => {
          setResult(response);
          toast.success('Top-up request submitted');
        },
        onError: (error) => {
          const axiosError = error as AxiosError<ProblemDetail>;
          const status = axiosError.response?.status;
          const body = axiosError.response?.data;

          if (status === 409) {
            toast.info('This request was already submitted');
            return;
          }

          if (body?.fieldErrors) {
            for (const [field, message] of Object.entries(body.fieldErrors)) {
              setError(field as keyof TopUpRequestFormData, { message });
            }
            return;
          }

          toast.error(body?.detail || 'Failed to submit top-up request. Please try again.');
        },
      },
    );
  });

  const handleReset = () => {
    setResult(null);
    setIdempotencyKey(crypto.randomUUID());
    reset();
    submitTopUp.reset();
  };

  const copyId = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (result) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-100">Request Submitted</CardTitle>
          <CardDescription>
            Your top-up request is now pending admin approval.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Request ID</span>
              <button
                type="button"
                onClick={() => copyId(result.id)}
                className="flex items-center gap-1.5 font-mono text-sm text-foreground hover:text-zinc-300 transition-colors"
              >
                {result.id.slice(0, 8)}...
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
              <StatusBadge status={result.status} />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={handleReset}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              New Request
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
        <CardTitle className="text-lg text-zinc-100">Request a Top-Up</CardTitle>
        <CardDescription>
          Submit a request to add funds to your wallet. An admin will review and approve it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-border bg-muted/30 p-4 mb-6">
          <p className="text-sm font-medium text-foreground mb-2">How it works</p>
          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
            <li>Submit your request with the desired amount</li>
            <li>An admin reviews and approves your request</li>
            <li>The balance is credited to your wallet</li>
          </ol>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (TZS)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="1"
              placeholder="0.00"
              aria-invalid={!!errors.amount}
              {...register('amount', { valueAsNumber: true })}
            />
            <p className="text-xs text-muted-foreground">Min TZS 1 · Max TZS 50,000,000</p>
            {errors.amount && (
              <p className="text-sm text-destructive">{errors.amount.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="referenceNote">
              Reference Note{' '}
              <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Textarea
              id="referenceNote"
              placeholder="e.g. Bank deposit reference, payment receipt number..."
              maxLength={500}
              rows={3}
              aria-invalid={!!errors.referenceNote}
              {...register('referenceNote')}
            />
            {errors.referenceNote && (
              <p className="text-sm text-destructive">{errors.referenceNote.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitTopUp.isPending}
          >
            {submitTopUp.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PlusCircle className="h-4 w-4 mr-1" />
            )}
            Submit Request
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
