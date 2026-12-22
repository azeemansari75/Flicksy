const DEFAULT_AUTH_API_BASE_URL = 'http://localhost:5246';
const DEFAULT_MOVIES_API_BASE_URL = 'http://localhost:5098';

function normalizeBaseUrl(rawUrl: string | undefined, fallback: string): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return fallback;
  }

  return trimmed.replace(/\/+$/, '');
}

export const API_CONFIG = {
  authBaseUrl: normalizeBaseUrl(
    import.meta.env.VITE_AUTH_API_BASE_URL,
    DEFAULT_AUTH_API_BASE_URL,
  ),
  moviesBaseUrl: normalizeBaseUrl(
    import.meta.env.VITE_MOVIES_API_BASE_URL,
    DEFAULT_MOVIES_API_BASE_URL,
  ),
  timeoutMs: 30_000,
} as const;
