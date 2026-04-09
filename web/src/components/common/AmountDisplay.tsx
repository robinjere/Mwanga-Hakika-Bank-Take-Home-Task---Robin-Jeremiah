import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

interface AmountDisplayProps {
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  currency?: string;
  className?: string;
}

export default function AmountDisplay({ amount, type, currency = 'TZS', className }: AmountDisplayProps) {
  const isCredit = type === 'CREDIT';

  return (
    <span
      className={cn(
        'font-mono tabular-nums',
        isCredit ? 'text-zinc-100' : 'text-red-400',
        className,
      )}
    >
      {isCredit ? '+' : '–'}
      {formatCurrency(amount, currency)}
    </span>
  );
}
