import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Copy,
  Loader2,
} from 'lucide-react';

import PageHeader from '@/components/common/PageHeader';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import AmountDisplay from '@/components/common/AmountDisplay';
import ErrorMessage from '@/components/common/ErrorMessage';
import { CardSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

import { useWalletById, useWalletTransactions, useAdminTopUp } from '@/hooks/useAdmin';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Transaction } from '@/types/transaction';

const topUpSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: 'Enter a valid amount' })
    .min(1, 'Minimum amount is 1')
    .max(50_000_000, 'Maximum amount is 50,000,000'),
});

type TopUpFormData = z.infer<typeof topUpSchema>;

const TX_PAGE_SIZE = 10;

const txColumns: ColumnDef<Transaction>[] = [
  {
    header: 'Reference',
    cell: (row) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.referenceId.slice(0, 10)}…
      </span>
    ),
  },
  {
    header: 'Type',
    cell: (row) => (
      <span className={row.type === 'CREDIT' ? 'text-zinc-100' : 'text-red-400'}>
        {row.type}
      </span>
    ),
  },
  {
    header: 'Amount',
    cell: (row) => (
      <AmountDisplay amount={row.amount} type={row.type} className="text-sm" />
    ),
  },
  {
    header: 'Balance After',
    cell: (row) => (
      <span className="font-mono text-sm tabular-nums">
        {formatCurrency(row.balanceAfter)}
      </span>
    ),
  },
  {
    header: 'Status',
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    header: 'Date',
    cell: (row) => (
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(row.createdAt)}
      </span>
    ),
  },
];

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-xs text-muted-foreground shrink-0">{label}</span>
      <span className="text-sm text-foreground text-right">{children}</span>
    </div>
  );
}

function CopyableId({ value }: { value: string }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    toast.success('Copied to clipboard');
  };

  return (
    <span className="inline-flex items-center gap-1">
      <span className="font-mono text-xs truncate max-w-[200px]">{value}</span>
      <Button variant="ghost" size="icon-xs" onClick={handleCopy}>
        <Copy className="h-3 w-3" />
      </Button>
    </span>
  );
}

export default function WalletDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [txPage, setTxPage] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const wallet = useWalletById(id ?? '');
  const transactions = useWalletTransactions(id ?? '', { page: txPage, size: TX_PAGE_SIZE });
  const topUpMutation = useAdminTopUp();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TopUpFormData>({
    resolver: zodResolver(topUpSchema),
  });

  const onSubmitTopUp = (data: TopUpFormData) => {
    if (!id) return;

    topUpMutation.mutate(
      { walletId: id, amount: data.amount, idempotencyKey },
      {
        onSuccess: () => {
          toast.success(`Top-up of ${formatCurrency(data.amount)} applied successfully`);
          reset();
          setIdempotencyKey(crypto.randomUUID());
        },
        onError: (err) => {
          const message =
            (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
            'Failed to apply top-up';
          toast.error(message);
        },
      },
    );
  };

  return (
    <div>
      <PageHeader title="Wallet Detail" description="Wallet information and direct top-up">
        <Button variant="outline" size="sm" onClick={() => navigate('/admin/wallets')}>
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Wallets
        </Button>
      </PageHeader>

      {wallet.isError && (
        <div className="mb-4">
          <ErrorMessage message={(wallet.error as Error)?.message || 'Failed to load wallet'} />
        </div>
      )}

      {/* Top section: Wallet Info + Top-Up Panel */}
      <div className="grid gap-4 lg:grid-cols-2 mb-8">
        {/* Wallet Info Card */}
        {wallet.isLoading ? (
          <CardSkeleton />
        ) : wallet.data ? (
          <Card>
            <CardHeader>
              <CardTitle>Wallet Information</CardTitle>
              <CardDescription>Account details and balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <DetailRow label="Wallet ID">
                  <CopyableId value={wallet.data.id} />
                </DetailRow>
                <Separator />
                <DetailRow label="User ID">
                  <CopyableId value={wallet.data.userId} />
                </DetailRow>
                <Separator />
                <DetailRow label="Balance">
                  <span className="font-mono text-lg font-bold text-foreground">
                    {formatCurrency(wallet.data.balance, wallet.data.currency)}
                  </span>
                </DetailRow>
                <Separator />
                <DetailRow label="Currency">
                  {wallet.data.currency}
                </DetailRow>
                <Separator />
                <DetailRow label="Created">
                  {formatDate(wallet.data.createdAt)}
                </DetailRow>
                <DetailRow label="Updated">
                  {formatDate(wallet.data.updatedAt)}
                </DetailRow>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Direct Top-Up Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Direct Top-Up</CardTitle>
            <CardDescription>Add funds directly to this wallet</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmitTopUp)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (TZS)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="Enter amount"
                  {...register('amount')}
                />
                {errors.amount && (
                  <p className="text-xs text-destructive">{errors.amount.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={topUpMutation.isPending}
              >
                {topUpMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    Applying…
                  </>
                ) : (
                  'Apply Top-Up'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Transaction History</h2>

        {transactions.isError && (
          <div className="mb-4">
            <ErrorMessage
              message={(transactions.error as Error)?.message || 'Failed to load transactions'}
            />
          </div>
        )}

        <DataTable
          columns={txColumns}
          data={transactions.data?.content ?? []}
          totalElements={transactions.data?.totalElements ?? 0}
          page={txPage}
          pageSize={TX_PAGE_SIZE}
          onPageChange={setTxPage}
          isLoading={transactions.isLoading}
          emptyMessage="No transactions for this wallet"
        />
      </div>
    </div>
  );
}
