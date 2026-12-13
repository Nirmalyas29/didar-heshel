/** Typed-ish access to environment variables. Import from here, never from import.meta.env directly. */
export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, ''),
  siteUrl: import.meta.env.VITE_SITE_URL ?? '',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
}
