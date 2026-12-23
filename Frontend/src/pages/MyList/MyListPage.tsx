import { useQueries } from '@tanstack/react-query';
import { Bookmark, Film, Play, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TrailerPreviewModal } from '../../components/home/TrailerPreviewModal';
import { useWatchlist } from '../../hooks/useWatchlist';
import { ROUTE_PATHS } from '../../routes/routePaths';
import {
  getMovieDetails,
  mapMovieDetailsToCatalogTitle,
} from '../../services/api';
import { extractAuthError } from '../../services/auth';
import type { CatalogTitle } from '../../types/catalog.types';

const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';

function formatAddedDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'Saved recently';
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatYear(releaseDate?: string | null): string | null {
  if (!releaseDate) {
    return null;
  }
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

export function MyListPage() {
  const {
    items,
    pendingMovieIds,
    isLoading,
    error,
    refetch,
    mutationError,
    clearMutationError,
    removeMovie,
  } = useWatchlist();
  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(
    null,
  );

  const detailQueries = useQueries({
    queries: items.map((item) => ({
      queryKey: ['movie-details', item.tmdbMovieId] as const,
      queryFn: () => getMovieDetails(item.tmdbMovieId),
      staleTime: 5 * 60 * 1000,
      retry: 1,
    })),
  });

  if (isLoading) {
    return (
      <div className="min-h-[65vh] bg-[#141414]">
        <LoadingSpinner fullScreen label="Loading your My List..." />
      </div>
    );
  }

  if (error) {
    const parsedError = extractAuthError(
      error,
      'Unable to load your saved movies right now.',
    );

    return (
      <section className="mx-auto max-w-screen-2xl px-6 py-12 sm:px-10 lg:px-12">
        <ErrorState
          title="Could not load My List"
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
            Personal Collection
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            My List
          </h1>
          <p className="mt-2 text-sm text-[#B3B3B3]">
            Movies you saved to watch later, synced to your Flicksy account.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1F1F1F] px-4 py-1.5 text-sm text-neutral-200">
          <Bookmark className="h-4 w-4 text-[#E50914]" aria-hidden="true" />
          <span>
            {items.length} {items.length === 1 ? 'movie' : 'movies'}
          </span>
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
          title="Your My List is empty"
          description="Save movies from the homepage or any movie details page to keep your watchlist organized here."
          action={
            <Link
              to={ROUTE_PATHS.HOME}
              className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B20710]"
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              <span>Browse Movies</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-5">
          {items.map((item, index) => {
            const detailQuery = detailQueries[index];
            const details = detailQuery?.data;
            const isDetailLoading = Boolean(detailQuery?.isLoading);
            const isRemoving = pendingMovieIds.has(item.tmdbMovieId);
            const posterUrl = details?.poster_path
              ? `${TMDB_POSTER_BASE}${details.poster_path}`
              : null;
            const releaseYear = formatYear(details?.release_date);
            const title = details?.title ?? `Movie #${item.tmdbMovieId}`;
            const accessibleTitle = details?.title ?? `saved movie ${item.tmdbMovieId}`;
            const catalogMovie = details
              ? mapMovieDetailsToCatalogTitle(details, index)
              : null;

            return (
              <article
                key={item.tmdbMovieId}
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

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#B3B3B3]">
                          {releaseYear ? <span>{releaseYear}</span> : null}
                          {releaseYear ? <span aria-hidden="true">•</span> : null}
                          <span>Added {formatAddedDate(item.addedAt)}</span>
                        </div>

                        {detailQuery?.isError ? (
                          <p className="mt-1 text-xs text-amber-300">
                            Metadata temporarily unavailable
                          </p>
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
                    ) : catalogMovie ? (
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
                    ) : null}

                    <button
                      type="button"
                      onClick={() => void removeMovie(item.tmdbMovieId)}
                      disabled={isRemoving}
                      aria-busy={isRemoving}
                      aria-label={`Remove ${accessibleTitle} from My List`}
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
                        {isRemoving ? 'Removing...' : 'Remove from My List'}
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
