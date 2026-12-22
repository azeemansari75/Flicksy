import type {
  AddToHistoryRequest,
  WatchHistoryItem,
} from '../../types/api.types';
import { authApiClient } from './authApiClient';

export async function getHistory(): Promise<WatchHistoryItem[]> {
  const { data } = await authApiClient.get<WatchHistoryItem[]>('/api/history');
  return data;
}

export async function addToHistory(
  tmdbMovieId: number,
): Promise<WatchHistoryItem> {
  const payload: AddToHistoryRequest = { tmdbMovieId };
  const { data } = await authApiClient.post<WatchHistoryItem>(
    '/api/history',
    payload,
  );
  return data;
}

export async function removeMovieFromHistory(
  tmdbMovieId: number,
): Promise<void> {
  await authApiClient.delete(`/api/history/${tmdbMovieId}`);
}

export async function clearHistory(): Promise<void> {
  await authApiClient.delete('/api/history');
}
