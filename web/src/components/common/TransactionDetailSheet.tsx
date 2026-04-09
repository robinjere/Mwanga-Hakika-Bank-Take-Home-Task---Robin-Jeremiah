import type { Transaction } from '@/types/transaction';
import StatusBadge from '@/components/common/StatusBadge';
import AmountDisplay from '@/components/common/AmountDisplay';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TransactionDetailSheetProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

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
  };

  return (
    <span className="inline-flex items-center gap-1">
      <span className="font-mono text-xs truncate max-w-[180px]">{value}</span>
      <Button variant="ghost" size="icon-xs" onClick={handleCopy}>
        <Copy className="h-3 w-3" />
      </Button>
    </span>
  );
}

export default function TransactionDetailSheet({
  transaction,
  open,
  onOpenChange,
}: TransactionDetailSheetProps) {
  if (!transaction) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Transaction Details</SheetTitle>
          <SheetDescription>
            {formatDate(transaction.createdAt)}
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 space-y-1">
          <div className="flex items-center justify-between py-3">
            <StatusBadge status={transaction.status} />
            <AmountDisplay
              amount={transaction.amount}
              type={transaction.type}
              className="text-lg font-semibold"
            />
          </div>

          <Separator />

          <DetailRow label="Transaction ID">
            <CopyableId value={transaction.id} />
          </DetailRow>

          <DetailRow label="Reference ID">
            <CopyableId value={transaction.referenceId} />
          </DetailRow>

          <DetailRow label="Type">
            <span className={transaction.type === 'CREDIT' ? 'text-zinc-100' : 'text-red-400'}>
              {transaction.type}
            </span>
          </DetailRow>

          <Separator />

          <DetailRow label="Balance Before">
            {formatCurrency(transaction.balanceBefore)}
          </DetailRow>

          <DetailRow label="Balance After">
            {formatCurrency(transaction.balanceAfter)}
          </DetailRow>

          <Separator />

          {transaction.description && (
            <DetailRow label="Description">
              {transaction.description}
            </DetailRow>
          )}

          <DetailRow label="Wallet ID">
            <CopyableId value={transaction.walletId} />
          </DetailRow>

          <DetailRow label="Idempotency Key">
            <span className="font-mono text-xs truncate max-w-[180px] inline-block">
              {transaction.idempotencyKey}
            </span>
          </DetailRow>
        </div>
      </SheetContent>
    </Sheet>
  );
}
