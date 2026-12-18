import axios, { type AxiosInstance } from 'axios';
import { API_CONFIG } from './apiConfig';

export const moviesApiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.moviesBaseUrl,
  timeout: API_CONFIG.timeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});
