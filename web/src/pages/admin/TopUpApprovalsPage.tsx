import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

import PageHeader from '@/components/common/PageHeader';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ErrorMessage from '@/components/common/ErrorMessage';
import RejectReasonDialog from '@/components/forms/RejectReasonDialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useTopUpRequests, useApproveTopUp } from '@/hooks/useAdmin';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { TopUpApprovalResponse } from '@/types/topup';
import type { AxiosError } from 'axios';

interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
}

const PAGE_SIZE = 20;

function ActionsCell({
  row,
  onApprove,
  onReject,
}: {
  row: TopUpApprovalResponse;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  if (row.status !== 'PENDING') return null;

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="xs" onClick={() => onApprove(row.id)}>
        <CheckCircle className="h-3 w-3 mr-1 text-green-400" />
        Approve
      </Button>
      <Button variant="ghost" size="xs" onClick={() => onReject(row.id)}>
        <XCircle className="h-3 w-3 mr-1 text-red-400" />
        Reject
      </Button>
    </div>
  );
}

export default function TopUpApprovalsPage() {
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [page, setPage] = useState(0);

  // Approve dialog state
  const [approveTarget, setApproveTarget] = useState<string | null>(null);
  const [approveKey, setApproveKey] = useState(() => crypto.randomUUID());

  // Reject dialog state
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useTopUpRequests({
    page,
    size: PAGE_SIZE,
    status: statusFilter || undefined,
  });

  const approveTopUp = useApproveTopUp();

  const handleApproveClick = (id: string) => {
    setApproveKey(crypto.randomUUID());
    setApproveTarget(id);
  };

  const handleApproveConfirm = () => {
    if (!approveTarget) return;
    approveTopUp.mutate(
      { requestId: approveTarget, idempotencyKey: approveKey },
      {
        onSuccess: () => {
          toast.success('Top-up request approved');
          setApproveTarget(null);
        },
        onError: (err) => {
          const axiosErr = err as AxiosError<ProblemDetail>;
          const detail = axiosErr.response?.data?.detail ?? 'Failed to approve request';
          toast.error(detail);
          setApproveTarget(null);
        },
      },
    );
  };

  const handleRejectClick = (id: string) => {
    setRejectTarget(id);
  };

  const handleTabChange = (value: string | number | null) => {
    if (typeof value === 'string') {
      setStatusFilter(value);
      setPage(0);
    }
  };

  const columns: ColumnDef<TopUpApprovalResponse>[] = [
    {
      header: 'Request ID',
      cell: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.id.slice(0, 12)}…
        </span>
      ),
    },
    {
      header: 'Wallet ID',
      cell: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.walletId.slice(0, 12)}…
        </span>
      ),
    },
    {
      header: 'Amount',
      cell: (row) => (
        <span className="font-mono text-sm tabular-nums text-foreground">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      header: 'Reference Note',
      cell: (row) => (
        <span className="text-xs text-muted-foreground max-w-[200px] truncate block">
          {row.referenceNote || '—'}
        </span>
      ),
    },
    {
      header: 'Submitted',
      cell: (row) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Actions',
      cell: (row) => (
        <ActionsCell
          row={row}
          onApprove={handleApproveClick}
          onReject={handleRejectClick}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Top-Up Approvals" description="Review and manage top-up requests" />

      <Tabs defaultValue="PENDING" value={statusFilter} onValueChange={handleTabChange}>
        <TabsList variant="line" className="mb-6">
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
        </TabsList>

        {isError && (
          <div className="mb-4">
            <ErrorMessage message={(error as Error)?.message || 'Failed to load top-up requests'} />
          </div>
        )}

        <TabsContent value={statusFilter}>
          <DataTable
            columns={columns}
            data={data?.content ?? []}
            totalElements={data?.totalElements ?? 0}
            page={page}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            isLoading={isLoading}
            emptyMessage={`No ${statusFilter.toLowerCase()} top-up requests`}
          />
        </TabsContent>
      </Tabs>

      {/* Approve Confirmation Dialog */}
      <AlertDialog open={approveTarget !== null} onOpenChange={(open) => { if (!open) setApproveTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Top-Up Request</AlertDialogTitle>
            <AlertDialogDescription>
              This will credit the requested amount to the user&apos;s wallet. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={approveTopUp.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleApproveConfirm} disabled={approveTopUp.isPending}>
              {approveTopUp.isPending ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  Approving…
                </>
              ) : (
                'Approve'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Dialog */}
      {rejectTarget && (
        <RejectReasonDialog
          open={rejectTarget !== null}
          onOpenChange={(open) => { if (!open) setRejectTarget(null); }}
          requestId={rejectTarget}
        />
      )}
    </div>
  );
}
