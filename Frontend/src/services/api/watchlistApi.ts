import type {
  AddToWatchlistRequest,
  WatchlistItem,
} from '../../types/api.types';
import { moviesApiClient } from './moviesApiClient';

export async function getWatchlist(): Promise<WatchlistItem[]> {
  const { data } = await moviesApiClient.get<WatchlistItem[]>('/api/watchlist');
  return data;
}

export async function addToWatchlist(
  tmdbMovieId: number,
): Promise<WatchlistItem> {
  const payload: AddToWatchlistRequest = { tmdbMovieId };
  const { data } = await moviesApiClient.post<WatchlistItem>(
    '/api/watchlist',
    payload,
  );
  return data;
}

export async function removeFromWatchlist(tmdbMovieId: number): Promise<void> {
  await moviesApiClient.delete(`/api/watchlist/${tmdbMovieId}`);
}
