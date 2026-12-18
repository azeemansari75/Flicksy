import axios, { type AxiosInstance } from 'axios';
import { API_CONFIG } from './apiConfig';

export const authApiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.authBaseUrl,
  timeout: API_CONFIG.timeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});
