import { useMutation } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import * as authApi from '@/api/auth.api';
import type { LoginRequest, RegisterRequest } from '@/types/auth';

function decodeToken(token: string) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  return {
    id: payload.sub as string,
    fullName: (payload.fullName ?? '') as string,
    email: (payload.email ?? '') as string,
    role: payload.role as 'USER' | 'ADMIN',
  };
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (res) => {
      const user = decodeToken(res.accessToken);
      setAuth(res.accessToken, user);

      const from = (location.state as { from?: string })?.from;
      if (from) {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard', {
          replace: true,
        });
      }
    },
  });
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: (res) => {
      const user = decodeToken(res.accessToken);
      setAuth(res.accessToken, user);
      navigate('/dashboard', { replace: true });
    },
  });
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clearAuth();
      navigate('/login', { replace: true });
    },
  });
}
