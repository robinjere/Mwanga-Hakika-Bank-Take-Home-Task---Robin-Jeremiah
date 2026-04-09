import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, PlusCircle, Copy, Check } from 'lucide-react';
import { useState } from 'react';

import PageHeader from '@/components/common/PageHeader';
import { CardSkeleton } from '@/components/common/LoadingSkeleton';
import TransactionRow from '@/components/common/TransactionRow';
import ErrorMessage from '@/components/common/ErrorMessage';
import { Button } from '@/components/ui/button';
import { useMyWallet } from '@/hooks/useWallet';
import { useTransferHistory } from '@/hooks/useTransactions';
import { formatCurrency } from '@/lib/utils';

function CopyableId({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
      title="Copy wallet ID"
    >
      <span>{value.slice(0, 8)}…{value.slice(-4)}</span>
      {copied ? (
        <Check className="h-3 w-3 text-green-400" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </button>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const wallet = useMyWallet();
  const history = useTransferHistory({ page: 0, size: 5 });

  return (
    <div>
      <PageHeader title="Dashboard" description="Your wallet overview" />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Balance Card */}
        {wallet.isLoading ? (
          <CardSkeleton />
        ) : wallet.isError ? (
          <ErrorMessage message="Failed to load wallet" />
        ) : wallet.data ? (
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Your Wallet
            </p>
            <p className="mt-3 text-4xl font-mono font-bold text-foreground">
              {formatCurrency(wallet.data.balance, wallet.data.currency)}
            </p>
            <div className="mt-2">
              <CopyableId value={wallet.data.id} />
            </div>
          </div>
        ) : null}

        {/* Quick Actions */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col justify-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Quick Actions
          </p>
          <div className="flex flex-wrap gap-3 mt-1">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => navigate('/transfer')}
            >
              <ArrowLeftRight className="h-4 w-4" />
              Send Money
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => navigate('/top-up')}
            >
              <PlusCircle className="h-4 w-4" />
              Request Top-Up
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Recent Transactions
          </h2>
          <Button
            variant="link"
            className="text-muted-foreground hover:text-foreground px-0"
            onClick={() => navigate('/history')}
          >
            View all
          </Button>
        </div>

        {history.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-lg border border-border bg-card px-4 py-3 h-[58px]"
              />
            ))}
          </div>
        ) : history.isError ? (
          <ErrorMessage message="Failed to load transactions" />
        ) : history.data && history.data.content.length > 0 ? (
          <div className="space-y-2">
            {history.data.content.map((txn) => (
              <TransactionRow key={txn.id} transaction={txn} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card py-12 text-center">
            <p className="text-muted-foreground text-sm">
              No transactions yet
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
