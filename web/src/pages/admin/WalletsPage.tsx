import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import ErrorMessage from '@/components/common/ErrorMessage';
import { useWallets } from '@/hooks/useAdmin';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Eye, X } from 'lucide-react';
import type { Wallet } from '@/types/wallet';

const PAGE_SIZE = 20;

const columns: ColumnDef<Wallet>[] = [
  {
    header: 'Wallet ID',
    cell: (row) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.id.slice(0, 12)}…
      </span>
    ),
  },
  {
    header: 'User ID',
    cell: (row) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.userId.slice(0, 12)}…
      </span>
    ),
  },
  {
    header: 'Balance',
    cell: (row) => (
      <span className="font-mono text-sm tabular-nums text-foreground">
        {formatCurrency(row.balance, row.currency)}
      </span>
    ),
  },
  {
    header: 'Currency',
    cell: (row) => (
      <span className="text-xs text-muted-foreground">{row.currency}</span>
    ),
  },
  {
    header: 'Created',
    cell: (row) => (
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(row.createdAt)}
      </span>
    ),
  },
  {
    header: 'Actions',
    cell: () => (
      <Button variant="ghost" size="xs">
        <Eye className="h-3 w-3 mr-1" />
        View
      </Button>
    ),
  },
];

export default function WalletsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading, isError, error } = useWallets({
    page,
    size: PAGE_SIZE,
    search: search || undefined,
  });

  const handleSearch = () => {
    setSearch(searchInput.trim());
    setPage(0);
  };

  const clearSearch = () => {
    setSearchInput('');
    setSearch('');
    setPage(0);
  };

  return (
    <div>
      <PageHeader title="All Wallets" description="View and manage user wallets" />

      {/* Search Bar */}
      <div className="flex items-center gap-2 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search by wallet UUID…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-8"
          />
        </div>
        <Button variant="outline" size="sm" onClick={handleSearch}>
          Search
        </Button>
        {search && (
          <Button variant="ghost" size="sm" onClick={clearSearch}>
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {isError && (
        <div className="mb-4">
          <ErrorMessage message={(error as Error)?.message || 'Failed to load wallets'} />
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
        onRowClick={(wallet) => navigate(`/admin/wallets/${wallet.id}`)}
        emptyMessage="No wallets found"
      />
    </div>
  );
}
