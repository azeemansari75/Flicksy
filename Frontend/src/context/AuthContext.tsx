import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setAuthUnauthorizedHandler } from '../services/api/authApiClient';
import {
  clearStoredSession,
  getCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredSession,
  setStoredUser,
} from '../services/auth';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserProfile,
} from '../types/api.types';
import { AuthContext, type AuthContextValue } from './authContextValue';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isHydrating, setIsHydrating] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  );

  const logout = useCallback((): void => {
    clearStoredSession();
    setUser(null);
  }, []);

  useEffect(() => {
    setAuthUnauthorizedHandler(() => {
      setUser(null);
      setIsHydrating(false);
    });

    return () => {
      setAuthUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!cancelled) {
          setStoredUser(currentUser);
          setUser(currentUser);
        }
      } catch {
        clearStoredSession();
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsHydrating(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginRequest): Promise<LoginResponse> => {
    const response = await loginUser(payload);
    setStoredSession(response.accessToken, response.expiresAt, response.user);
    setUser(response.user);
    return response;
  }, []);

  const register = useCallback(
    async (payload: RegisterRequest): Promise<UserProfile> => {
      return registerUser(payload);
    },
    [],
  );

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      return null;
    }

    const currentUser = await getCurrentUser();
    setStoredUser(currentUser);
    setUser(currentUser);
    return currentUser;
  }, []);

  const setAuthenticatedUser = useCallback((nextUser: UserProfile): void => {
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isHydrating,
      login,
      register,
      logout,
      refreshUser,
      setAuthenticatedUser,
    }),
    [user, isHydrating, login, register, logout, refreshUser, setAuthenticatedUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
