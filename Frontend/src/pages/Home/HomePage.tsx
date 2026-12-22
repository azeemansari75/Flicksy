import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import {
  HeroBannerSkeleton,
  MovieRowSkeleton,
} from '../../components/common/Skeletons';
import { HeroBanner } from '../../components/home/HeroBanner';
import { MovieRow } from '../../components/home/MovieRow';
import { TrailerPreviewModal } from '../../components/home/TrailerPreviewModal';
import { HOMEPAGE_ROWS } from '../../data/mockCatalog';
import { useWatchlist } from '../../hooks/useWatchlist';
import { getPopularMovies } from '../../services/api';
import type { CatalogRow, CatalogTitle } from '../../types/catalog.types';

export function HomePage() {
  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(null);
  const {
    watchlistIds,
    pendingMovieIds,
    toggleWatchlist,
    mutationError,
    clearMutationError,
  } = useWatchlist();

  const { data: popularMovies, isLoading } = useQuery({
    queryKey: ['popular-movies'],
    queryFn: () => getPopularMovies(1),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const fallbackMovies = useMemo(() => {
    const seen = new Set<number>();
    const combined: CatalogTitle[] = [];
    for (const row of HOMEPAGE_ROWS) {
      for (const item of row.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          combined.push(item);
        }
      }
    }
    return combined;
  }, []);

  const catalogMovies = useMemo(
    () =>
      popularMovies && popularMovies.length > 0 ? popularMovies : fallbackMovies,
    [popularMovies, fallbackMovies],
  );

  const heroMovies = useMemo(
    () => catalogMovies.slice(0, 5),
    [catalogMovies],
  );

  const carouselRow = useMemo<CatalogRow>(
    () => ({
      id: 'popular-movies',
      title: 'Popular Movies',
      items: catalogMovies.length > 5 ? catalogMovies.slice(5) : catalogMovies,
    }),
    [catalogMovies],
  );

  const handleToggleWatchlist = useCallback(
    (movie: CatalogTitle): void => {
      void toggleWatchlist(movie.id);
    },
    [toggleWatchlist],
  );

  if (isLoading && !popularMovies) {
    return (
      <div className="w-full overflow-x-hidden bg-black pb-14">
        <HeroBannerSkeleton />
        <MovieRowSkeleton />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-hidden bg-black pb-14">
      <HeroBanner
        movies={heroMovies}
        onWatchTrailer={setSelectedTrailer}
        watchlistIds={watchlistIds}
        pendingWatchlistIds={pendingMovieIds}
        onToggleWatchlist={handleToggleWatchlist}
      />

      {mutationError ? (
        <div
          role="alert"
          className="mx-auto mt-4 flex max-w-screen-2xl items-center justify-between gap-4 px-6 sm:px-10 lg:px-12"
        >
          <div className="flex w-full items-center justify-between gap-4 rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
            <span>{mutationError}</span>
            <button
              type="button"
              onClick={clearMutationError}
              className="rounded border border-red-400/30 px-2.5 py-1 text-xs font-medium text-red-100 transition hover:bg-red-500/20"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-6 sm:mt-7">
        <MovieRow
          row={carouselRow}
          onWatchTrailer={setSelectedTrailer}
          watchlistIds={watchlistIds}
          pendingWatchlistIds={pendingMovieIds}
          onToggleWatchlist={handleToggleWatchlist}
        />
      </div>

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </div>
  );
}
