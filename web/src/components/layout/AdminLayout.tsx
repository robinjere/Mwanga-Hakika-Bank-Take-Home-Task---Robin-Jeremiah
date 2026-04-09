import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  PlusCircle,
  BarChart3,
  Wallet,
  CheckCircle,
  Layers,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import type { NavSection } from '@/components/layout/AppLayout';
import { usePendingTopUpsCount } from '@/hooks/useAdmin';

export default function AdminLayout() {
  const { data: pendingCount } = usePendingTopUpsCount();

  const adminSections: NavSection[] = [
    {
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/transfer', label: 'Transfer Money', icon: ArrowLeftRight },
        { to: '/history', label: 'Transactions', icon: Receipt },
        { to: '/top-up', label: 'Request Top-Up', icon: PlusCircle },
      ],
    },
    {
      title: 'Administration',
      items: [
        { to: '/admin/dashboard', label: 'Admin Dashboard', icon: BarChart3 },
        { to: '/admin/wallets', label: 'Wallets', icon: Wallet },
        { to: '/admin/top-up-approvals', label: 'Top-Up Approvals', icon: CheckCircle, badge: pendingCount },
        { to: '/admin/bulk-transfer', label: 'Bulk Transfer', icon: Layers },
      ],
    },
  ];

  return <AppLayout sections={adminSections} />;
}
