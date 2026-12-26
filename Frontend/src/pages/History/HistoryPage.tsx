import { useQueries } from '@tanstack/react-query';
import { Clock, Film, History, Play, RotateCcw, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TrailerPreviewModal } from '../../components/home/TrailerPreviewModal';
import { useWatchHistory } from '../../hooks/useWatchHistory';
import { ROUTE_PATHS } from '../../routes/routePaths';
import {
  getMovieDetails,
  mapMovieDetailsToCatalogTitle,
} from '../../services/api';
import { extractAuthError } from '../../services/auth';
import type { MovieDetails } from '../../types/api.types';
import type { CatalogTitle } from '../../types/catalog.types';
import { createBackdropArtwork, createPosterArtwork } from '../../utils/artwork';

const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';

function formatWatchedTimestamp(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'Watched recently';
  }
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatYear(releaseDate?: string | null): string | null {
  if (!releaseDate) {
    return null;
  }
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

export function HistoryPage() {
  const {
    items,
    pendingMovieIds,
    isClearing,
    isLoading,
    error,
    refetch,
    mutationError,
    clearMutationError,
    removeMovieHistory,
    clearAllHistory,
  } = useWatchHistory();
  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(
    null,
  );

  const uniqueMovieIds = useMemo(
    () => Array.from(new Set(items.map((item) => item.tmdbMovieId))),
    [items],
  );

  const watchCountsByMovieId = useMemo(() => {
    const counts = new Map<number, number>();
    for (const item of items) {
      counts.set(item.tmdbMovieId, (counts.get(item.tmdbMovieId) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  const detailQueries = useQueries({
    queries: uniqueMovieIds.map((tmdbMovieId) => ({
      queryKey: ['movie-details', tmdbMovieId] as const,
      queryFn: () => getMovieDetails(tmdbMovieId),
      staleTime: 5 * 60 * 1000,
      retry: false,
    })),
  });

  const detailsByMovieId = useMemo(() => {
    const map = new Map<
      number,
      {
        data?: MovieDetails;
        isLoading: boolean;
        isError: boolean;
        refetch: () => Promise<unknown>;
      }
    >();
    uniqueMovieIds.forEach((movieId, idx) => {
      const q = detailQueries[idx];
      map.set(movieId, {
        data: q?.data,
        isLoading: Boolean(q?.isLoading),
        isError: Boolean(q?.isError),
        refetch: () => (q ? q.refetch() : Promise.resolve()),
      });
    });
    return map;
  }, [detailQueries, uniqueMovieIds]);

  if (isLoading) {
    return (
      <div className="min-h-[65vh] bg-[#141414]">
        <LoadingSpinner fullScreen label="Loading your Watch History..." />
      </div>
    );
  }

  if (error) {
    const parsedError = extractAuthError(
      error,
      'Unable to load your Watch History right now.',
    );

    return (
      <section className="mx-auto max-w-screen-2xl px-6 py-12 sm:px-10 lg:px-12">
        <ErrorState
          title="Could not load Watch History"
          message={parsedError.message}
          onRetry={() => void refetch()}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-screen-2xl px-6 py-10 sm:px-10 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E50914]">
            Activity Log
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Watch History
          </h1>
          <p className="mt-2 text-sm text-[#B3B3B3]">
            Trailers you have played, sorted newest first. Repeated watches are
            preserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1F1F1F] px-4 py-1.5 text-sm text-neutral-200">
            <History className="h-4 w-4 text-[#E50914]" aria-hidden="true" />
            <span>
              {items.length} {items.length === 1 ? 'watch' : 'watches'}
            </span>
          </div>

          {items.length > 0 ? (
            <button
              type="button"
              onClick={() => void clearAllHistory()}
              disabled={isClearing}
              aria-busy={isClearing}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/60 px-3.5 py-2 text-xs font-semibold text-neutral-200 transition hover:border-[#E50914] hover:bg-[#E50914]/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isClearing ? (
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden="true"
                />
              ) : (
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isClearing ? 'Clearing...' : 'Clear History'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {mutationError ? (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          <span>{mutationError}</span>
          <button
            type="button"
            onClick={clearMutationError}
            className="rounded border border-red-400/30 px-2.5 py-1 text-xs font-medium text-red-100 transition hover:bg-red-500/20"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="No trailers watched yet"
          description="When you play a trailer on Flicksy, it will appear here in chronological order."
          icon={<History className="h-6 w-6" aria-hidden="true" />}
          action={
            <Link
              to={ROUTE_PATHS.HOME}
              className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B20710]"
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              <span>Explore Movies</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-5">
          {items.map((item, index) => {
            const detailState = detailsByMovieId.get(item.tmdbMovieId);
            const details = detailState?.data;
            const isDetailLoading = Boolean(detailState?.isLoading);
            const isRemoving =
              isClearing || pendingMovieIds.has(item.tmdbMovieId);
            const watchCount = watchCountsByMovieId.get(item.tmdbMovieId) ?? 1;
            const posterUrl = details?.poster_path
              ? `${TMDB_POSTER_BASE}${details.poster_path}`
              : null;
            const releaseYear = formatYear(details?.release_date);
            const title = details?.title ?? `Movie #${item.tmdbMovieId}`;
            const accessibleTitle = details?.title ?? `watched movie ${item.tmdbMovieId}`;
            const catalogMovie: CatalogTitle = details
              ? mapMovieDetailsToCatalogTitle(details, index)
              : {
                  id: item.tmdbMovieId,
                  mediaType: 'movie',
                  title,
                  overview: 'Movie metadata is temporarily unavailable.',
                  releaseYear: new Date().getFullYear(),
                  rating: 0,
                  runtimeLabel: 'Feature Film',
                  maturityRating: 'PG-13',
                  genres: ['Cinema'],
                  posterUrl: createPosterArtwork(title, 'Cinema', index),
                  backdropUrl: createBackdropArtwork(title, index),
                  trailerTitle: `${title} — Official Trailer`,
                };

            return (
              <article
                key={`${item.tmdbMovieId}-${item.watchedAt}-${index}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1F1F1F] transition hover:border-white/25"
              >
                <Link
                  to={`/movie/${item.tmdbMovieId}`}
                  aria-label={`View details for ${accessibleTitle}`}
                  className="relative block aspect-[2/3] w-full overflow-hidden bg-[#141414]"
                >
                  {isDetailLoading ? (
                    <div
                      aria-hidden="true"
                      className="flex h-full w-full animate-pulse flex-col justify-end bg-[#262626] p-3"
                    >
                      <div className="h-3 w-2/3 rounded bg-white/10" />
                    </div>
                  ) : posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={`${title} poster`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[#B3B3B3]">
                      <Film className="h-8 w-8 opacity-60" aria-hidden="true" />
                      <span className="text-xs font-medium">{title}</span>
                    </div>
                  )}

                  {typeof details?.vote_average === 'number' &&
                  details.vote_average > 0 ? (
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                      <Star
                        className="h-3 w-3 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                      <span>{details.vote_average.toFixed(1)}</span>
                    </span>
                  ) : null}
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                  <div>
                    {isDetailLoading ? (
                      <div aria-label="Loading movie details" className="space-y-2">
                        <div className="h-4 w-4/5 animate-pulse rounded bg-[#2A2A2A]" />
                        <div className="h-3 w-3/5 animate-pulse rounded bg-[#262626]" />
                      </div>
                    ) : (
                      <>
                        <Link
                          to={`/movie/${item.tmdbMovieId}`}
                          className="line-clamp-1 text-sm font-semibold text-white transition hover:text-[#E50914]"
                        >
                          {title}
                        </Link>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#B3B3B3]">
                          {releaseYear ? <span>{releaseYear}</span> : null}
                          {releaseYear ? <span aria-hidden="true">•</span> : null}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{formatWatchedTimestamp(item.watchedAt)}</span>
                          </span>
                        </div>

                        {detailState?.isError ? (
                          <div className="mt-1.5 flex items-center justify-between gap-2">
                            <p className="text-xs text-amber-300">
                              Metadata temporarily unavailable
                            </p>
                            <button
                              type="button"
                              onClick={() => void detailState.refetch()}
                              className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-400/30 px-2 py-0.5 text-[11px] font-medium text-amber-200 transition hover:bg-amber-400/15"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              <span>Retry</span>
                            </button>
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    {isDetailLoading ? (
                      <div
                        aria-hidden="true"
                        className="h-8 w-full animate-pulse rounded-md bg-[#2A2A2A]"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedTrailer(catalogMovie)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-white px-3 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200"
                      >
                        <Play
                          className="h-3.5 w-3.5 fill-current"
                          aria-hidden="true"
                        />
                        <span>Play Trailer</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void removeMovieHistory(item.tmdbMovieId)}
                      disabled={isRemoving}
                      aria-busy={isRemoving}
                      aria-label={
                        watchCount > 1
                          ? `Remove all ${watchCount} watches of ${accessibleTitle} from History`
                          : `Remove ${accessibleTitle} from History`
                      }
                      title={
                        watchCount > 1
                          ? `Removes all ${watchCount} history entries for ${accessibleTitle}`
                          : undefined
                      }
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-neutral-200 transition hover:border-[#E50914] hover:bg-[#E50914]/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isRemoving ? (
                        <span
                          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isRemoving
                          ? 'Removing...'
                          : watchCount > 1
                            ? 'Remove All Watches'
                            : 'Remove from History'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </section>
  );
}
