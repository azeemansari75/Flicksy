import axios, { AxiosHeaders, type AxiosInstance } from 'axios';
import { getStoredToken } from '../auth/tokenStorage';
import { notifyAuthUnauthorized } from './authApiClient';
import { API_CONFIG } from './apiConfig';

export const moviesApiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.moviesBaseUrl,
  timeout: API_CONFIG.timeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

moviesApiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', `Bearer ${token}`);
    config.headers = headers;
  }

  return config;
});

moviesApiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      notifyAuthUnauthorized();
    }

    return Promise.reject(error);
  },
);
