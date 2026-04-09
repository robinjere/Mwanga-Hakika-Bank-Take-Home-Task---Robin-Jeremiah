import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  Clock,
  Activity,
  HeartPulse,
  ArrowRight,
  CheckSquare,
  Layers,
} from 'lucide-react';

import PageHeader from '@/components/common/PageHeader';
import { CardSkeleton } from '@/components/common/LoadingSkeleton';
import ErrorMessage from '@/components/common/ErrorMessage';
import { Button } from '@/components/ui/button';
import { useWalletsCount, usePendingTopUpsCount, useHealthStatus } from '@/hooks/useAdmin';
import { useTransferHistory } from '@/hooks/useTransactions';

function StatCard({
  label,
  value,
  icon: Icon,
  isLoading,
  isError,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  isLoading: boolean;
  isError: boolean;
}) {
  if (isLoading) return <CardSkeleton />;
  if (isError)
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-xs text-destructive">Failed to load</p>
      </div>
    );

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="mt-3 text-3xl font-mono font-bold text-foreground">{value}</p>
    </div>
  );
}

function HealthIndicator({
  status,
  isLoading,
  isError,
}: {
  status?: string;
  isLoading: boolean;
  isError: boolean;
}) {
  if (isLoading) return <CardSkeleton />;

  const isUp = !isError && status === 'UP';

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          System Status
        </p>
        <HeartPulse className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            isUp ? 'bg-green-400' : 'bg-amber-400'
          }`}
        />
        <span className="text-lg font-semibold text-foreground">
          {isUp ? 'Healthy' : 'Degraded'}
        </span>
      </div>
    </div>
  );
}

function QuickLinkCard({
  title,
  description,
  icon: Icon,
  to,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  to: string;
}) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="group rounded-xl border border-border bg-card p-5 shadow-sm text-left transition-colors hover:bg-secondary/50"
    >
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </button>
  );
}

export default function AdminDashboardPage() {
  const walletsCount = useWalletsCount();
  const pendingTopUps = usePendingTopUpsCount();
  const transactions = useTransferHistory({ page: 0, size: 1 });
  const health = useHealthStatus();

  const hasErrors =
    walletsCount.isError && pendingTopUps.isError && transactions.isError && health.isError;

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="System overview and statistics" />

      {hasErrors && (
        <div className="mb-6">
          <ErrorMessage message="Unable to load dashboard data. Check your connection and try again." />
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Wallets"
          value={walletsCount.data ?? 0}
          icon={Wallet}
          isLoading={walletsCount.isLoading}
          isError={walletsCount.isError}
        />
        <StatCard
          label="Pending Top-Ups"
          value={pendingTopUps.data ?? 0}
          icon={Clock}
          isLoading={pendingTopUps.isLoading}
          isError={pendingTopUps.isError}
        />
        <StatCard
          label="Total Transactions"
          value={transactions.data?.totalElements ?? 0}
          icon={Activity}
          isLoading={transactions.isLoading}
          isError={transactions.isError}
        />
        <HealthIndicator
          status={health.data?.status}
          isLoading={health.isLoading}
          isError={health.isError}
        />
      </div>

      {/* Quick Links */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Links</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickLinkCard
            title="Manage Wallets"
            description="View all wallets and apply direct top-ups"
            icon={Wallet}
            to="/admin/wallets"
          />
          <QuickLinkCard
            title="Top-Up Approvals"
            description="Review and approve pending top-up requests"
            icon={CheckSquare}
            to="/admin/top-up-approvals"
          />
          <QuickLinkCard
            title="Bulk Transfer"
            description="Queue bulk transfers via RabbitMQ"
            icon={Layers}
            to="/admin/bulk-transfer"
          />
        </div>
      </div>
    </div>
  );
}
