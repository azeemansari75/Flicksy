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
import { useAuth } from '../../hooks/useAuth';
import { authApiClient, getPopularMovies } from '../../services/api';
import type { CatalogRow, CatalogTitle } from '../../types/catalog.types';

const WATCHLIST_STORAGE_KEY = 'flicksy_watchlist_ids';

function loadInitialWatchlistIds(): Set<number> {
  try {
    const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) {
      return new Set<number>();
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return new Set<number>(
        parsed.filter((value): value is number => typeof value === 'number'),
      );
    }
  } catch {
    // Ignore storage read errors.
  }
  return new Set<number>();
}

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<Set<number>>(
    () => loadInitialWatchlistIds(),
  );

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

  const handleToggleWatchlist = useCallback((movie: CatalogTitle): void => {
    setWatchlistIds((prev) => {
      const next = new Set(prev);
      const exists = next.has(movie.id);
      if (exists) {
        next.delete(movie.id);
      } else {
        next.add(movie.id);
      }

      try {
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify([...next]));
        if (isAuthenticated) {
          if (exists) {
            void authApiClient.delete(`/api/watchlist/${movie.id}`);
          } else {
            void authApiClient.post('/api/watchlist', { tmdbMovieId: movie.id });
          }
        }
      } catch {
        // Keep optimistic UI state cleanly even if storage/network is unavailable.
      }

      return next;
    });
  }, [isAuthenticated]);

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
        onToggleWatchlist={handleToggleWatchlist}
      />

      <div className="mt-6 sm:mt-7">
        <MovieRow row={carouselRow} onWatchTrailer={setSelectedTrailer} />
      </div>

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </div>
  );
}
