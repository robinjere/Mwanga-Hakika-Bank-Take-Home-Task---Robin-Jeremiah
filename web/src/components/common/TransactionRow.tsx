import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import type { Transaction } from '@/types/transaction';
import StatusBadge from '@/components/common/StatusBadge';
import AmountDisplay from '@/components/common/AmountDisplay';
import { formatDate } from '@/lib/utils';

interface TransactionRowProps {
  transaction: Transaction;
}

export default function TransactionRow({ transaction }: TransactionRowProps) {
  const isCredit = transaction.type === 'CREDIT';

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
        {isCredit ? (
          <ArrowDownLeft className="h-4 w-4 text-zinc-100" />
        ) : (
          <ArrowUpRight className="h-4 w-4 text-red-400" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground truncate">
          {transaction.description || (isCredit ? 'Received funds' : 'Sent funds')}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(transaction.createdAt)}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <StatusBadge status={transaction.status} />
        <AmountDisplay
          amount={transaction.amount}
          type={transaction.type}
          className="text-sm"
        />
      </div>
    </div>
  );
}
