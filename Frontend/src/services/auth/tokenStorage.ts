import type { UserProfile } from '../../types/api.types';

const TOKEN_STORAGE_KEY = 'flicksy_token';
const EXPIRES_AT_STORAGE_KEY = 'flicksy_token_expires_at';
const USER_STORAGE_KEY = 'flicksy_user';

function parseJwtExpirationMs(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    if (typeof payload.exp === 'number' && Number.isFinite(payload.exp)) {
      return payload.exp * 1000;
    }
  } catch {
    // Ignore malformed JWT payloads.
  }

  return null;
}

export function isSessionExpired(
  expiresAt: string | null,
  token: string | null,
): boolean {
  if (!token) {
    return true;
  }

  if (expiresAt) {
    const parsed = Date.parse(expiresAt);
    if (!Number.isNaN(parsed)) {
      return parsed <= Date.now();
    }
  }

  const jwtExpMs = parseJwtExpirationMs(token);
  if (jwtExpMs !== null) {
    return jwtExpMs <= Date.now();
  }

  return false;
}

export function getStoredToken(): string | null {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return null;
    }

    const expiresAt = localStorage.getItem(EXPIRES_AT_STORAGE_KEY);
    if (isSessionExpired(expiresAt, token)) {
      clearStoredSession();
      return null;
    }

    return token;
  } catch {
    return null;
  }
}

export function getStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (
      typeof parsed.userId === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return {
        userId: parsed.userId,
        email: parsed.email,
        personName: parsed.personName ?? null,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
  } catch {
    // Ignore invalid stored user JSON.
  }

  return null;
}

export function setStoredSession(
  accessToken: string,
  expiresAt: string,
  user: UserProfile,
): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    localStorage.setItem(EXPIRES_AT_STORAGE_KEY, expiresAt);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage write errors.
  }
}

export function setStoredUser(user: UserProfile): void {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage write errors.
  }
}

export function clearStoredSession(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(EXPIRES_AT_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem('flicksy_watchlist_ids');
  } catch {
    // Ignore storage removal errors.
  }
}
