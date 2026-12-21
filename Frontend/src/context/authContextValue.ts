import { createContext } from 'react';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserProfile,
} from '../types/api.types';

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  login: (payload: LoginRequest) => Promise<LoginResponse>;
  register: (payload: RegisterRequest) => Promise<UserProfile>;
  logout: () => void;
  refreshUser: () => Promise<UserProfile | null>;
  setAuthenticatedUser: (user: UserProfile) => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
