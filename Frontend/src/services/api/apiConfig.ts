const DEFAULT_AUTH_API_BASE_URL = 'http://localhost:5246';
const DEFAULT_MOVIES_API_BASE_URL = 'http://localhost:5098';

const LOCALHOST_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '[::1]',
  '0.0.0.0',
]);

function isLocalhostHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return (
    LOCALHOST_HOSTNAMES.has(normalized) ||
    normalized.endsWith('.localhost') ||
    normalized.startsWith('127.')
  );
}

function resolveApiBaseUrl(
  envVarName: 'VITE_AUTH_API_BASE_URL' | 'VITE_MOVIES_API_BASE_URL',
  rawUrl: string | undefined,
  devFallback: string,
): string {
  const trimmed = rawUrl?.trim();

  if (import.meta.env.PROD) {
    if (!trimmed) {
      throw new Error(
        `Missing required production environment variable ${envVarName}. Configure an HTTPS API base URL before building.`,
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(trimmed);
    } catch {
      throw new Error(
        `Invalid URL configured for ${envVarName} in production: "${trimmed}".`,
      );
    }

    if (parsedUrl.protocol !== 'https:') {
      throw new Error(
        `Production environment variable ${envVarName} must use HTTPS (received "${parsedUrl.protocol}//...").`,
      );
    }

    if (isLocalhostHostname(parsedUrl.hostname)) {
      throw new Error(
        `Production environment variable ${envVarName} cannot point to localhost or loopback host "${parsedUrl.hostname}".`,
      );
    }

    return trimmed.replace(/\/+$/, '');
  }

  if (!trimmed) {
    return devFallback;
  }

  return trimmed.replace(/\/+$/, '');
}

export const API_CONFIG = {
  authBaseUrl: resolveApiBaseUrl(
    'VITE_AUTH_API_BASE_URL',
    import.meta.env.VITE_AUTH_API_BASE_URL,
    DEFAULT_AUTH_API_BASE_URL,
  ),
  moviesBaseUrl: resolveApiBaseUrl(
    'VITE_MOVIES_API_BASE_URL',
    import.meta.env.VITE_MOVIES_API_BASE_URL,
    DEFAULT_MOVIES_API_BASE_URL,
  ),
  timeoutMs: 30_000,
} as const;
