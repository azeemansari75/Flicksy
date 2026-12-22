import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToHistory,
  clearHistory,
  getHistory,
  removeMovieFromHistory,
} from '../services/api';
import { extractAuthError } from '../services/auth';
import type { WatchHistoryItem } from '../types/api.types';
import { useAuth } from './useAuth';

export function getWatchHistoryQueryKey(userId: string | undefined) {
  return ['watch-history', userId ?? 'guest'] as const;
}

const EMPTY_PENDING_MOVIE_IDS = new Set<number>();

export function useWatchHistory() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [pendingMovieIds, setPendingMovieIds] = useState<Set<number>>(
    () => new Set<number>(),
  );
  const [isClearing, setIsClearing] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const inFlightRecordIdsRef = useRef<Set<number>>(new Set<number>());

  const userId = user?.userId;
  const queryKey = useMemo(() => getWatchHistoryQueryKey(userId), [userId]);

  useEffect(() => {
    if (!isAuthenticated) {
      queryClient.removeQueries({ queryKey: ['watch-history'] });
      inFlightRecordIdsRef.current.clear();
    }
  }, [isAuthenticated, queryClient]);

  const historyQuery = useQuery<WatchHistoryItem[]>({
    queryKey,
    queryFn: getHistory,
    enabled: isAuthenticated && Boolean(userId),
    retry: false,
    staleTime: 60_000,
  });

  const items = useMemo(
    () => (isAuthenticated ? historyQuery.data ?? [] : []),
    [historyQuery.data, isAuthenticated],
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

  const recordMutation = useMutation({
    mutationFn: (tmdbMovieId: number) => addToHistory(tmdbMovieId),
    onSuccess: (createdItem) => {
      queryClient.setQueryData<WatchHistoryItem[]>(queryKey, (prev = []) => [
        createdItem,
        ...prev,
      ]);
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (tmdbMovieId: number) => removeMovieFromHistory(tmdbMovieId),
    onSuccess: (_data, tmdbMovieId) => {
      setMutationError(null);
      queryClient.setQueryData<WatchHistoryItem[]>(queryKey, (prev = []) =>
        prev.filter((item) => item.tmdbMovieId !== tmdbMovieId),
      );
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      const parsed = extractAuthError(
        error,
        'Unable to remove this movie from Watch History. Please try again.',
      );
      if (parsed.status === 404) {
        void queryClient.invalidateQueries({ queryKey });
      }
      setMutationError(parsed.message);
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearHistory,
    onSuccess: () => {
      setMutationError(null);
      queryClient.setQueryData<WatchHistoryItem[]>(queryKey, []);
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      const parsed = extractAuthError(
        error,
        'Unable to clear Watch History right now. Please try again.',
      );
      setMutationError(parsed.message);
    },
  });

  const recordWatch = useCallback(
    async (tmdbMovieId: number): Promise<void> => {
      if (!isAuthenticated || !userId || tmdbMovieId <= 0) {
        return;
      }
      if (inFlightRecordIdsRef.current.has(tmdbMovieId)) {
        return;
      }

      inFlightRecordIdsRef.current.add(tmdbMovieId);
      try {
        await recordMutation.mutateAsync(tmdbMovieId);
      } catch {
        // History failures must never interrupt trailer playback.
      } finally {
        inFlightRecordIdsRef.current.delete(tmdbMovieId);
      }
    },
    [isAuthenticated, recordMutation, userId],
  );

  const removeMovieHistory = useCallback(
    async (tmdbMovieId: number): Promise<void> => {
      if (!isAuthenticated || tmdbMovieId <= 0 || pendingMovieIds.has(tmdbMovieId)) {
        return;
      }

      setMutationError(null);
      markPending(tmdbMovieId, true);
      try {
        await removeMutation.mutateAsync(tmdbMovieId);
      } catch {
        // Error state is surfaced via onError without optimistic deletion.
      } finally {
        markPending(tmdbMovieId, false);
      }
    },
    [isAuthenticated, markPending, pendingMovieIds, removeMutation],
  );

  const clearAllHistory = useCallback(async (): Promise<void> => {
    if (!isAuthenticated || isClearing) {
      return;
    }

    setMutationError(null);
    setIsClearing(true);
    try {
      await clearMutation.mutateAsync();
    } catch {
      // Error state is surfaced via onError without optimistic clearing.
    } finally {
      setIsClearing(false);
    }
  }, [clearMutation, isAuthenticated, isClearing]);

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  return {
    items,
    pendingMovieIds: isAuthenticated ? pendingMovieIds : EMPTY_PENDING_MOVIE_IDS,
    isClearing: isAuthenticated && isClearing,
    isLoading: isAuthenticated && historyQuery.isLoading,
    isFetching: isAuthenticated && historyQuery.isFetching,
    error: isAuthenticated ? historyQuery.error : null,
    refetch: historyQuery.refetch,
    mutationError: isAuthenticated ? mutationError : null,
    clearMutationError,
    recordWatch,
    removeMovieHistory,
    clearAllHistory,
  };
}
