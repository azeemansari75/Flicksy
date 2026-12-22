import axios from 'axios';
import type {
  ApiProblemDetails,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UpdateProfileRequest,
  UserProfile,
} from '../../types/api.types';
import { authApiClient } from '../api/authApiClient';

export interface AuthErrorInfo {
  message: string;
  fieldErrors: Record<string, string>;
  status?: number;
}

function normalizeFieldKey(rawKey: string): string {
  if (!rawKey) {
    return '';
  }
  return rawKey.charAt(0).toLowerCase() + rawKey.slice(1);
}

export function extractAuthError(
  error: unknown,
  fallbackMessage: string,
): AuthErrorInfo {
  if (!axios.isAxiosError(error)) {
    return { message: fallbackMessage, fieldErrors: {} };
  }

  const status = error.response?.status;
  const data = error.response?.data as ApiProblemDetails | undefined;

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return {
        message: 'Authentication request timed out. Please try again.',
        fieldErrors: {},
      };
    }

    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return {
        message: 'Authentication request was canceled. Please try again.',
        fieldErrors: {},
      };
    }

    return {
      message: 'Unable to reach the authentication service. Please ensure Auth.API is running.',
      fieldErrors: {},
    };
  }

  const fieldErrors: Record<string, string> = {};
  if (data?.errors && typeof data.errors === 'object') {
    for (const [key, messages] of Object.entries(data.errors)) {
      if (Array.isArray(messages) && messages.length > 0 && messages[0]) {
        fieldErrors[normalizeFieldKey(key)] = messages[0];
      }
    }
  }

  const firstFieldMessage = Object.values(fieldErrors)[0];
  const message =
    data?.message?.trim() ||
    firstFieldMessage ||
    data?.detail?.trim() ||
    data?.title?.trim() ||
    fallbackMessage;

  return {
    message,
    fieldErrors,
    status,
  };
}

export async function registerUser(
  payload: RegisterRequest,
): Promise<UserProfile> {
  const { data } = await authApiClient.post<UserProfile>(
    '/api/auth/register',
    payload,
  );
  return data;
}

export async function loginUser(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await authApiClient.post<LoginResponse>(
    '/api/auth/login',
    payload,
  );
  return data;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const { data } = await authApiClient.get<UserProfile>('/api/auth/me');
  return data;
}

export async function updateProfile(
  payload: UpdateProfileRequest,
): Promise<UserProfile> {
  const { data } = await authApiClient.put<UserProfile>(
    '/api/auth/profile',
    payload,
  );
  return data;
}
