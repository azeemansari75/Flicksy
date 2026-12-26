import axios, { AxiosHeaders, type AxiosInstance } from 'axios';
import { clearStoredSession, getStoredToken } from '../auth/tokenStorage';
import { API_CONFIG } from './apiConfig';

type UnauthorizedListener = () => void;

let unauthorizedListener: UnauthorizedListener | null = null;
let isNotifyingUnauthorized = false;

export function setAuthUnauthorizedHandler(
  listener: UnauthorizedListener | null,
): void {
  unauthorizedListener = listener;
}

export function notifyAuthUnauthorized(): void {
  clearStoredSession();
  if (unauthorizedListener && !isNotifyingUnauthorized) {
    isNotifyingUnauthorized = true;
    try {
      unauthorizedListener();
    } finally {
      isNotifyingUnauthorized = false;
    }
  }
}

const PUBLIC_AUTH_PATHS = ['/api/auth/login', '/api/auth/register'];

function isPublicAuthEndpoint(url: string | undefined): boolean {
  if (!url) {
    return false;
  }

  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

export const authApiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.authBaseUrl,
  timeout: API_CONFIG.timeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

authApiClient.interceptors.request.use((config) => {
  if (isPublicAuthEndpoint(config.url)) {
    return config;
  }

  const token = getStoredToken();
  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', `Bearer ${token}`);
    config.headers = headers;
  }

  return config;
});

authApiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !isPublicAuthEndpoint(error.config?.url)
    ) {
      notifyAuthUnauthorized();
    }

    return Promise.reject(error);
  },
);
