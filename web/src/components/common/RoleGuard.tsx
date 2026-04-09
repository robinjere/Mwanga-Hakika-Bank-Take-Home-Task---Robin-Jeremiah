import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface Props {
  role: 'USER' | 'ADMIN';
  children: React.ReactNode;
}

export default function RoleGuard({ role, children }: Props) {
  const user = useAuthStore((s) => s.user);

  if (user && user.role !== role) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
