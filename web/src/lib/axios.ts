import axios from 'axios';
import env from '@/config/env';
import { useAuthStore } from '@/store/authStore';

const api = axios.create({
  baseURL: env.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // send httpOnly refresh cookie
});

// ── Request interceptor ──────────────────────────────────
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Add X-Request-ID for log correlation
  config.headers['X-Request-ID'] = crypto.randomUUID();

  // Auto-generate Idempotency-Key for state-mutating methods
  const method = config.method?.toUpperCase();
  if (
    (method === 'POST' || method === 'PUT' || method === 'PATCH') &&
    !config.headers['Idempotency-Key']
  ) {
    config.headers['Idempotency-Key'] = crypto.randomUUID();
  }

  return config;
});

// ── Response interceptor (silent refresh on 401) ─────────
let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh once per request
    if (
      error.response?.status === 401 &&
      !originalRequest._retried &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retried = true;

      try {
        // Dedupe concurrent refresh calls
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken();
        }
        const newToken = await refreshPromise;
        refreshPromise = null;

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        refreshPromise = null;
        useAuthStore.getState().clearAuth();
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

async function refreshAccessToken(): Promise<string> {
  const { data } = await axios.post<{ accessToken: string }>(
    `${env.apiBaseUrl}/auth/refresh`,
    {},
    { withCredentials: true },
  );

  const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
  useAuthStore.getState().setAuth(data.accessToken, {
    id: payload.sub,
    fullName: payload.fullName ?? '',
    email: payload.email ?? '',
    role: payload.role,
  });

  return data.accessToken;
}

export { refreshAccessToken };
export default api;
