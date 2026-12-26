import type {
  AddToHistoryRequest,
  WatchHistoryItem,
} from '../../types/api.types';
import { moviesApiClient } from './moviesApiClient';

export async function getHistory(): Promise<WatchHistoryItem[]> {
  const { data } = await moviesApiClient.get<WatchHistoryItem[]>('/api/history');
  return data;
}

export async function addToHistory(
  tmdbMovieId: number,
): Promise<WatchHistoryItem> {
  const payload: AddToHistoryRequest = { tmdbMovieId };
  const { data } = await moviesApiClient.post<WatchHistoryItem>(
    '/api/history',
    payload,
  );
  return data;
}

export async function removeMovieFromHistory(
  tmdbMovieId: number,
): Promise<void> {
  await moviesApiClient.delete(`/api/history/${tmdbMovieId}`);
}

export async function clearHistory(): Promise<void> {
  await moviesApiClient.delete('/api/history');
}
