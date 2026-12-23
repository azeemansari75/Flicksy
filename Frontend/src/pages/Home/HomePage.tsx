import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import {
  HeroBannerSkeleton,
  MovieRowSkeleton,
} from '../../components/common/Skeletons';
import { HeroBanner } from '../../components/home/HeroBanner';
import { MovieRow } from '../../components/home/MovieRow';
import { TrailerPreviewModal } from '../../components/home/TrailerPreviewModal';
import { useWatchlist } from '../../hooks/useWatchlist';
import {
  extractMoviesError,
  getPopularMoviesPage,
  getUpcomingMoviesPage,
} from '../../services/api';
import type { CatalogRow, CatalogTitle } from '../../types/catalog.types';

const MAX_POPULAR_PAGES = 6;

const DISCOVERY_ROW_TITLES = [
  'Top Picks on Flicksy',
  'Trending Worldwide',
  'Critically Acclaimed',
  'Featured Cinema',
  'More Movies to Discover',
] as const;

export function HomePage() {
  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(
    null,
  );
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const {
    watchlistIds,
    pendingMovieIds,
    toggleWatchlist,
    mutationError,
    clearMutationError,
  } = useWatchlist();

  const popularQuery = useInfiniteQuery({
    queryKey: ['popular-movies-paged'],
    queryFn: ({ pageParam }) => getPopularMoviesPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const maxPage = Math.min(lastPage.totalPages || 1, MAX_POPULAR_PAGES);
      return lastPage.page < maxPage ? lastPage.page + 1 : undefined;
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const upcomingQuery = useQuery({
    queryKey: ['upcoming-movies', 1],
    queryFn: () => getUpcomingMoviesPage(1),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = popularQuery;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: '400px 0px' },
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const { heroMovies, discoveryRows } = useMemo(() => {
    const seenIds = new Set<number>();
    const popularPages = popularQuery.data?.pages ?? [];
    const firstPopular = popularPages[0]?.items ?? [];
    const upcomingItems = upcomingQuery.data?.items ?? [];

    if (firstPopular.length === 0 && upcomingItems.length === 0) {
      return { heroMovies: [], discoveryRows: [] };
    }

    const heroSource = firstPopular.length > 0 ? firstPopular : upcomingItems;
    const hero = heroSource.slice(0, 5);
    for (const movie of hero) {
      seenIds.add(movie.id);
    }

    const takeUnique = (items: CatalogTitle[]): CatalogTitle[] => {
      const unique: CatalogTitle[] = [];
      for (const item of items) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          unique.push(item);
        }
      }
      return unique;
    };

    const rows: CatalogRow[] = [];

    const popularRowItems = takeUnique(firstPopular);
    if (popularRowItems.length > 0) {
      rows.push({
        id: 'popular-movies',
        title: 'Popular Movies',
        items: popularRowItems,
      });
    }

    const upcomingRowItems = takeUnique(upcomingItems);
    if (upcomingRowItems.length > 0) {
      rows.push({
        id: 'upcoming-releases',
        title: 'Upcoming Releases',
        items: upcomingRowItems,
      });
    }

    popularPages.slice(1).forEach((pageData, idx) => {
      const pageItems = takeUnique(pageData.items);
      if (pageItems.length > 0) {
        rows.push({
          id: `discover-page-${pageData.page}`,
          title:
            DISCOVERY_ROW_TITLES[idx] ?? `More Movies — Page ${pageData.page}`,
          items: pageItems,
        });
      }
    });

    return { heroMovies: hero, discoveryRows: rows };
  }, [popularQuery.data, upcomingQuery.data]);

  const handleToggleWatchlist = useCallback(
    (movie: CatalogTitle): void => {
      void toggleWatchlist(movie.id);
    },
    [toggleWatchlist],
  );

  if (popularQuery.isLoading && !popularQuery.data) {
    return (
      <div className="w-full overflow-x-clip bg-black pb-12">
        <HeroBannerSkeleton />
        <div className="mt-6 space-y-8 sm:mt-8">
          <MovieRowSkeleton />
          <MovieRowSkeleton />
        </div>
      </div>
    );
  }

  if (popularQuery.isError && heroMovies.length === 0) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-7 lg:px-10">
        <ErrorState
          title="Could not load Flicksy catalog"
          message={extractMoviesError(
            popularQuery.error,
            'Unable to load movies right now. Please try again.',
          )}
          onRetry={() => {
            void popularQuery.refetch();
            void upcomingQuery.refetch();
          }}
        />
      </section>
    );
  }

  if (heroMovies.length === 0 && discoveryRows.length === 0) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-7 lg:px-10">
        <EmptyState
          title="No movies available"
          description="Our movie catalog did not return any titles right now."
          action={
            <button
              type="button"
              onClick={() => {
                void popularQuery.refetch();
                void upcomingQuery.refetch();
              }}
              className="rounded-md bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
            >
              Retry
            </button>
          }
        />
      </section>
    );
  }

  return (
    <div className="w-full overflow-x-clip bg-black pb-12">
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
          className="mx-auto mt-4 flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10"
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

      <div className="mt-6 space-y-8 sm:mt-8 sm:space-y-10">
        {discoveryRows.map((row) => (
          <MovieRow
            key={row.id}
            row={row}
            showHeading
            onWatchTrailer={setSelectedTrailer}
            watchlistIds={watchlistIds}
            pendingWatchlistIds={pendingMovieIds}
            onToggleWatchlist={handleToggleWatchlist}
          />
        ))}
      </div>

      {isFetchingNextPage ? (
        <div className="mt-8">
          <MovieRowSkeleton />
        </div>
      ) : null}

      <div ref={loadMoreRef} className="h-4 w-full" aria-hidden="true" />

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </div>
  );
}
