import type {
  AddToWatchlistRequest,
  WatchlistItem,
} from '../../types/api.types';
import { authApiClient } from './authApiClient';

export async function getWatchlist(): Promise<WatchlistItem[]> {
  const { data } = await authApiClient.get<WatchlistItem[]>('/api/watchlist');
  return data;
}

export async function addToWatchlist(
  tmdbMovieId: number,
): Promise<WatchlistItem> {
  const payload: AddToWatchlistRequest = { tmdbMovieId };
  const { data } = await authApiClient.post<WatchlistItem>(
    '/api/watchlist',
    payload,
  );
  return data;
}

export async function removeFromWatchlist(tmdbMovieId: number): Promise<void> {
  await authApiClient.delete(`/api/watchlist/${tmdbMovieId}`);
}
