import { useState } from 'react';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import AmountDisplay from '@/components/common/AmountDisplay';
import TransactionDetailSheet from '@/components/common/TransactionDetailSheet';
import ErrorMessage from '@/components/common/ErrorMessage';
import { useTransferHistory } from '@/hooks/useTransactions';
import { formatDate } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import type { Transaction, TransactionType, TransactionStatus } from '@/types/transaction';

const PAGE_SIZE = 20;

const columns: ColumnDef<Transaction>[] = [
  {
    header: 'ID',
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
        TZS {row.balanceAfter.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    header: 'Description',
    cell: (row) => (
      <span className="text-sm text-muted-foreground truncate max-w-[200px] inline-block">
        {row.description || '—'}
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

export default function TransactionHistoryPage() {
  const [page, setPage] = useState(0);
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const hasFilters = typeFilter || statusFilter || dateFrom || dateTo;

  const { data, isLoading, isError, error } = useTransferHistory({
    page,
    size: PAGE_SIZE,
    type: typeFilter,
    status: statusFilter,
    from: dateFrom,
    to: dateTo,
  });

  const clearFilters = () => {
    setTypeFilter('');
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(0);
  };

  return (
    <div>
      <PageHeader
        title="Transaction History"
        description="View all your transactions"
      />

      {/* Filters Bar */}
      <div className="flex flex-wrap items-end gap-3 mb-6">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Type</label>
          <Select
            value={typeFilter}
            onValueChange={(val) => {
              setTypeFilter(val as TransactionType | '');
              setPage(0);
            }}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              <SelectItem value="CREDIT">Credit</SelectItem>
              <SelectItem value="DEBIT">Debit</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Status</label>
          <Select
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val as TransactionStatus | '');
              setPage(0);
            }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
              <SelectItem value="REVERSED">Reversed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">From</label>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(0);
            }}
            className="w-[150px]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">To</label>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(0);
            }}
            className="w-[150px]"
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="mb-px">
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {isError && (
        <div className="mb-4">
          <ErrorMessage message={(error as Error)?.message || 'Failed to load transactions'} />
        </div>
      )}

      <DataTable
        columns={columns}
        data={data?.content ?? []}
        totalElements={data?.totalElements ?? 0}
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        isLoading={isLoading}
        onRowClick={setSelectedTx}
        emptyMessage="No transactions yet"
      />

      <TransactionDetailSheet
        transaction={selectedTx}
        open={!!selectedTx}
        onOpenChange={(open) => !open && setSelectedTx(null)}
      />
    </div>
  );
}
