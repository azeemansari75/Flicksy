import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '../routes/routePaths';
import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from '../services/api';
import { extractAuthError } from '../services/auth';
import type { WatchlistItem } from '../types/api.types';
import { useAuth } from './useAuth';

export function getWatchlistQueryKey(userId: string | undefined) {
  return ['watchlist', userId ?? 'guest'] as const;
}

const EMPTY_MOVIE_IDS = new Set<number>();

export function useWatchlist() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const [pendingMovieIds, setPendingMovieIds] = useState<Set<number>>(
    () => new Set<number>(),
  );
  const [mutationError, setMutationError] = useState<string | null>(null);

  const userId = user?.userId;
  const queryKey = useMemo(() => getWatchlistQueryKey(userId), [userId]);

  useEffect(() => {
    if (!isAuthenticated) {
      queryClient.removeQueries({ queryKey: ['watchlist'] });
    }
  }, [isAuthenticated, queryClient]);

  const watchlistQuery = useQuery<WatchlistItem[]>({
    queryKey,
    queryFn: getWatchlist,
    enabled: isAuthenticated && Boolean(userId),
    retry: false,
    staleTime: 60_000,
  });

  const items = useMemo(
    () => (isAuthenticated ? watchlistQuery.data ?? [] : []),
    [isAuthenticated, watchlistQuery.data],
  );

  const watchlistIds = useMemo(
    () => new Set<number>(items.map((item) => item.tmdbMovieId)),
    [items],
  );

  const markPending = useCallback((tmdbMovieId: number, pending: boolean) => {
    setPendingMovieIds((prev) => {
      const next = new Set(prev);
      if (pending) {
        next.add(tmdbMovieId);
      } else {
        next.delete(tmdbMovieId);
      }
      return next;
    });
  }, []);

  const addMutation = useMutation({
    mutationFn: (tmdbMovieId: number) => addToWatchlist(tmdbMovieId),
    onSuccess: (createdItem) => {
      setMutationError(null);
      queryClient.setQueryData<WatchlistItem[]>(queryKey, (prev = []) => {
        if (prev.some((item) => item.tmdbMovieId === createdItem.tmdbMovieId)) {
          return prev;
        }
        return [createdItem, ...prev];
      });
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      const parsed = extractAuthError(
        error,
        'Unable to add this movie to My List. Please try again.',
      );
      if (parsed.status === 409) {
        void queryClient.invalidateQueries({ queryKey });
      }
      setMutationError(parsed.message);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (tmdbMovieId: number) => removeFromWatchlist(tmdbMovieId),
    onSuccess: (_data, tmdbMovieId) => {
      setMutationError(null);
      queryClient.setQueryData<WatchlistItem[]>(queryKey, (prev = []) =>
        prev.filter((item) => item.tmdbMovieId !== tmdbMovieId),
      );
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      const parsed = extractAuthError(
        error,
        'Unable to remove this movie from My List. Please try again.',
      );
      if (parsed.status === 404) {
        void queryClient.invalidateQueries({ queryKey });
      }
      setMutationError(parsed.message);
    },
  });

  const redirectToLogin = useCallback((): void => {
    const requestedPath = `${location.pathname}${location.search}${location.hash}`;
    navigate(ROUTE_PATHS.LOGIN, { state: { from: requestedPath } });
  }, [location.hash, location.pathname, location.search, navigate]);

  const addMovie = useCallback(
    async (tmdbMovieId: number): Promise<void> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }
      if (tmdbMovieId <= 0 || pendingMovieIds.has(tmdbMovieId)) {
        return;
      }
      if (watchlistIds.has(tmdbMovieId)) {
        return;
      }

      setMutationError(null);
      markPending(tmdbMovieId, true);
      try {
        await addMutation.mutateAsync(tmdbMovieId);
      } catch {
        // Error state is handled in onError without optimistic updates.
      } finally {
        markPending(tmdbMovieId, false);
      }
    },
    [
      addMutation,
      isAuthenticated,
      markPending,
      pendingMovieIds,
      redirectToLogin,
      watchlistIds,
    ],
  );

  const removeMovie = useCallback(
    async (tmdbMovieId: number): Promise<void> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }
      if (tmdbMovieId <= 0 || pendingMovieIds.has(tmdbMovieId)) {
        return;
      }

      setMutationError(null);
      markPending(tmdbMovieId, true);
      try {
        await removeMutation.mutateAsync(tmdbMovieId);
      } catch {
        // Error state is handled in onError without optimistic updates.
      } finally {
        markPending(tmdbMovieId, false);
      }
    },
    [
      isAuthenticated,
      markPending,
      pendingMovieIds,
      redirectToLogin,
      removeMutation,
    ],
  );

  const toggleWatchlist = useCallback(
    async (tmdbMovieId: number): Promise<void> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }
      if (tmdbMovieId <= 0 || pendingMovieIds.has(tmdbMovieId)) {
        return;
      }

      if (watchlistIds.has(tmdbMovieId)) {
        await removeMovie(tmdbMovieId);
      } else {
        await addMovie(tmdbMovieId);
      }
    },
    [
      addMovie,
      isAuthenticated,
      pendingMovieIds,
      redirectToLogin,
      removeMovie,
      watchlistIds,
    ],
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const effectivePendingMovieIds = isAuthenticated
    ? pendingMovieIds
    : EMPTY_MOVIE_IDS;
  const effectiveMutationError = isAuthenticated ? mutationError : null;

  return {
    items,
    watchlistIds,
    pendingMovieIds: effectivePendingMovieIds,
    isLoading: isAuthenticated && watchlistQuery.isLoading,
    isFetching: isAuthenticated && watchlistQuery.isFetching,
    error: isAuthenticated ? watchlistQuery.error : null,
    refetch: watchlistQuery.refetch,
    mutationError: effectiveMutationError,
    clearMutationError,
    addMovie,
    removeMovie,
    toggleWatchlist,
  };
}
