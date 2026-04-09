import { cn } from '@/lib/utils';

type Status = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED' | 'APPROVED' | 'REJECTED';

const statusConfig: Record<Status, { dot: string; text: string }> = {
  COMPLETED: { dot: 'bg-green-400', text: 'text-zinc-100' },
  APPROVED: { dot: 'bg-green-400', text: 'text-zinc-100' },
  PENDING: { dot: 'bg-amber-400', text: 'text-zinc-400' },
  FAILED: { dot: 'bg-red-400', text: 'text-red-400' },
  REJECTED: { dot: 'bg-red-400', text: 'text-red-400' },
  REVERSED: { dot: 'bg-zinc-500', text: 'text-zinc-500' },
};

export default function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status] ?? statusConfig.PENDING;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/30 px-2.5 py-0.5 text-xs font-medium',
        config.text,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {status}
    </span>
  );
}
