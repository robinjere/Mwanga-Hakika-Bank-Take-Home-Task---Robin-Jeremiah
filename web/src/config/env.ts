const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
  isDev: import.meta.env.DEV,
} as const;

if (!env.apiBaseUrl) throw new Error('VITE_API_BASE_URL is not set');

export default env;
