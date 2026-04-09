import { Inbox, CheckSquare, Wallet } from 'lucide-react';

type EmptyVariant = 'transactions' | 'approvals' | 'wallets' | 'generic';

interface EmptyStateProps {
  variant?: EmptyVariant;
  message?: string;
  icon?: React.ReactNode;
}

const defaults: Record<EmptyVariant, { icon: React.ReactNode; message: string }> = {
  transactions: {
    icon: <Inbox className="h-12 w-12" />,
    message: 'No transactions yet',
  },
  approvals: {
    icon: <CheckSquare className="h-12 w-12" />,
    message: 'No pending approvals',
  },
  wallets: {
    icon: <Wallet className="h-12 w-12" />,
    message: 'No wallets found',
  },
  generic: {
    icon: <Inbox className="h-12 w-12" />,
    message: 'No data found',
  },
};

export default function EmptyState({ variant = 'generic', message, icon }: EmptyStateProps) {
  const config = defaults[variant];

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 px-6">
      <div className="text-muted-foreground/40">
        {icon ?? config.icon}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {message ?? config.message}
      </p>
    </div>
  );
}
