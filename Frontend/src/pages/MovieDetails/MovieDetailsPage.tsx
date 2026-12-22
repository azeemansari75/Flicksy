import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Film,
  Play,
  Plus,
  Star,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
import { cn } from '../../utils/cn';

const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';
const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';

function formatRuntime(minutes?: number | null): string | null {
  if (!minutes || minutes <= 0) {
    return null;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function formatYear(releaseDate?: string | null): string | null {
  if (!releaseDate) {
    return null;
  }
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

export function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const tmdbMovieId = Number(id);
  const isValidId = Number.isInteger(tmdbMovieId) && tmdbMovieId > 0;

  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(
    null,
  );
  const {
    watchlistIds,
    pendingMovieIds,
    toggleWatchlist,
    mutationError,
    clearMutationError,
  } = useWatchlist();

  const {
    data: movie,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['movie-details', tmdbMovieId] as const,
    queryFn: () => getMovieDetails(tmdbMovieId),
    enabled: isValidId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const catalogMovie = useMemo(
    () => (movie ? mapMovieDetailsToCatalogTitle(movie) : null),
    [movie],
  );

  if (!isValidId) {
    return (
      <section className="mx-auto max-w-screen-2xl px-6 py-12 sm:px-10 lg:px-12">
        <ErrorState
          title="Invalid movie ID"
          message="The requested movie identifier is invalid."
        />
        <div className="mt-6 flex justify-center">
          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#1F1F1F] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[65vh] bg-[#141414]">
        <LoadingSpinner fullScreen label="Loading movie details..." />
      </div>
    );
  }

  if (error || !movie) {
    const parsed = extractAuthError(
      error,
      'Unable to load this movie right now. Please try again.',
    );

    return (
      <section className="mx-auto max-w-screen-2xl px-6 py-12 sm:px-10 lg:px-12">
        <ErrorState
          title="Could not load movie details"
          message={parsed.message}
          onRetry={() => void refetch()}
        />
        <div className="mt-6 flex justify-center">
          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#1F1F1F] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>
    );
  }

  const backdropUrl = movie.backdrop_path
    ? `${TMDB_BACKDROP_BASE}${movie.backdrop_path}`
    : movie.poster_path
      ? `${TMDB_BACKDROP_BASE}${movie.poster_path}`
      : null;
  const posterUrl = movie.poster_path
    ? `${TMDB_POSTER_BASE}${movie.poster_path}`
    : null;
  const releaseYear = formatYear(movie.release_date);
  const runtimeLabel = formatRuntime(movie.runtime);
  const isInWatchlist = watchlistIds.has(tmdbMovieId);
  const isWatchlistPending = pendingMovieIds.has(tmdbMovieId);

  return (
    <div className="min-h-[75vh] bg-[#141414] pb-16">
      <div className="relative overflow-hidden border-b border-white/10 bg-black">
        {backdropUrl ? (
          <img
            src={backdropUrl}
            alt={`${movie.title} backdrop`}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/80 to-black/55" />

        <div className="relative mx-auto max-w-screen-2xl px-6 py-10 sm:px-10 lg:px-12 lg:py-14">
          <Link
            to={ROUTE_PATHS.HOME}
            className="mb-8 inline-flex items-center gap-2 rounded-md border border-white/15 bg-black/55 px-3.5 py-2 text-xs font-semibold text-neutral-200 backdrop-blur-sm transition hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Browse</span>
          </Link>

          <div className="flex flex-col gap-8 md:flex-row md:items-start">
            <div className="w-48 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#1F1F1F] shadow-2xl sm:w-56 md:w-64">
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt={`${movie.title} poster`}
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full items-center justify-center text-[#B3B3B3]">
                  <Film className="h-12 w-12 opacity-60" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {movie.title}
              </h1>

              {movie.tagline ? (
                <p className="mt-2 text-base italic text-neutral-300">
                  “{movie.tagline}”
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-neutral-200">
                {typeof movie.vote_average === 'number' &&
                movie.vote_average > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 font-semibold text-white">
                    <Star
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                    <span>{movie.vote_average.toFixed(1)}</span>
                  </span>
                ) : null}

                {releaseYear ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-neutral-200">
                    <Calendar className="h-3.5 w-3.5 text-[#B3B3B3]" aria-hidden="true" />
                    <span>{releaseYear}</span>
                  </span>
                ) : null}

                {runtimeLabel ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-neutral-200">
                    <Clock className="h-3.5 w-3.5 text-[#B3B3B3]" aria-hidden="true" />
                    <span>{runtimeLabel}</span>
                  </span>
                ) : null}
              </div>

              {movie.genres && movie.genres.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="rounded-md border border-white/10 bg-[#1F1F1F]/90 px-2.5 py-1 text-xs font-medium text-[#B3B3B3]"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              ) : null}

              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-neutral-200 sm:text-base">
                {movie.overview || 'No synopsis available for this title.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {catalogMovie ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTrailer(catalogMovie)}
                    className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
                  >
                    <Play
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    />
                    <span>Play Trailer</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => void toggleWatchlist(tmdbMovieId)}
                  disabled={isWatchlistPending}
                  aria-busy={isWatchlistPending}
                  aria-pressed={isInWatchlist}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-md border px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                    isInWatchlist
                      ? 'border-[#E50914] bg-[#E50914]/25 text-white hover:bg-[#E50914]/35'
                      : 'border-white/25 bg-black/65 text-white hover:bg-white/15',
                  )}
                >
                  {isWatchlistPending ? (
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                      aria-hidden="true"
                    />
                  ) : isInWatchlist ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {isWatchlistPending
                      ? isInWatchlist
                        ? 'Removing...'
                        : 'Adding...'
                      : isInWatchlist
                        ? 'Added to My List'
                        : 'Add to My List'}
                  </span>
                </button>
              </div>

              {mutationError ? (
                <div
                  role="alert"
                  className="mt-5 flex max-w-xl items-center justify-between gap-4 rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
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
            </div>
          </div>
        </div>
      </div>

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </div>
  );
}
