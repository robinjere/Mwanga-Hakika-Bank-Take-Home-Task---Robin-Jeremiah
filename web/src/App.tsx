import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { queryClient } from '@/lib/queryClient';
import { Toaster } from '@/components/ui/sonner';

const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((mod) => ({
        default: mod.ReactQueryDevtools,
      }))
    )
  : () => null;

import AuthLayout from '@/components/layout/AuthLayout';
import AppLayout from '@/components/layout/AppLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import RoleGuard from '@/components/common/RoleGuard';

import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import DashboardPage from '@/pages/user/DashboardPage';
import TransferPage from '@/pages/user/TransferPage';
import TransactionHistoryPage from '@/pages/user/TransactionHistoryPage';
import TopUpRequestPage from '@/pages/user/TopUpRequestPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import WalletsPage from '@/pages/admin/WalletsPage';
import WalletDetailPage from '@/pages/admin/WalletDetailPage';
import TopUpApprovalsPage from '@/pages/admin/TopUpApprovalsPage';
import BulkTransferPage from '@/pages/admin/BulkTransferPage';
import NotFoundPage from '@/pages/shared/NotFoundPage';
import UnauthorizedPage from '@/pages/shared/UnauthorizedPage';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected user routes */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/transfer" element={<TransferPage />} />
            <Route path="/history" element={<TransactionHistoryPage />} />
            <Route path="/top-up" element={<TopUpRequestPage />} />
          </Route>

          {/* Protected admin routes */}
          <Route
            element={
              <ProtectedRoute>
                <RoleGuard role="ADMIN">
                  <AdminLayout />
                </RoleGuard>
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/wallets" element={<WalletsPage />} />
            <Route path="/admin/wallets/:id" element={<WalletDetailPage />} />
            <Route path="/admin/top-up-approvals" element={<TopUpApprovalsPage />} />
            <Route path="/admin/bulk-transfer" element={<BulkTransferPage />} />
          </Route>

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

          {/* Error pages */}
          <Route path="/403" element={<UnauthorizedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
      <Suspense fallback={null}>
        <ReactQueryDevtools initialIsOpen={false} />
      </Suspense>
    </QueryClientProvider>
  );
}

export default App;
