import { useInfiniteQuery } from '@tanstack/react-query';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { useInfiniteSentinel } from '../../hooks/useInfiniteSentinel';
import { useWatchlist } from '../../hooks/useWatchlist';
import type { PagedCatalogMovies } from '../../services/api';
import { extractMoviesError } from '../../services/api';
import type { CatalogTitle } from '../../types/catalog.types';
import { EmptyState } from '../common/EmptyState';
import { ErrorState } from '../common/ErrorState';
import { TrailerPreviewModal } from '../home/TrailerPreviewModal';
import { DiscoveryGrid, DiscoveryGridSkeleton } from './DiscoveryGrid';

interface PagedMoviesCatalogProps {
  eyebrow: string;
  title: string;
  description: string;
  badgeLabel: string;
  icon: ReactNode;
  queryKey: readonly string[];
  fetchPage: (page: number) => Promise<PagedCatalogMovies>;
  emptyTitle: string;
  emptyDescription: string;
  showReleaseDate?: boolean;
  maxPages?: number;
}

export function PagedMoviesCatalog({
  eyebrow,
  title,
  description,
  badgeLabel,
  icon,
  queryKey,
  fetchPage,
  emptyTitle,
  emptyDescription,
  showReleaseDate = false,
  maxPages = 10,
}: PagedMoviesCatalogProps) {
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
    data,
    isLoading,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const cap = Math.min(lastPage.totalPages || 1, maxPages);
      return lastPage.page < cap ? lastPage.page + 1 : undefined;
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const handleLoadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  const sentinelRef = useInfiniteSentinel({
    hasNextPage: Boolean(hasNextPage),
    isFetchingNextPage,
    onLoadMore: handleLoadMore,
  });

  const items = useMemo(() => {
    const seen = new Set<number>();
    const combined: CatalogTitle[] = [];
    for (const page of data?.pages ?? []) {
      for (const item of page.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          combined.push(item);
        }
      }
    }
    return combined;
  }, [data]);

  const handleToggleWatchlist = useCallback(
    (movie: CatalogTitle): void => {
      void toggleWatchlist(movie.id);
    },
    [toggleWatchlist],
  );

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E50914]">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B3B3B3]">{description}</p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1F1F1F] px-4 py-1.5 text-sm text-neutral-200">
          {icon}
          <span>
            {items.length > 0 ? `${items.length} ${badgeLabel}` : badgeLabel}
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

      {isLoading ? (
        <DiscoveryGridSkeleton />
      ) : error && items.length === 0 ? (
        <ErrorState
          title={`Could not load ${title}`}
          message={extractMoviesError(error, 'Unable to load movies from Movies.API.')}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          <DiscoveryGrid
            items={items}
            watchlistIds={watchlistIds}
            pendingWatchlistIds={pendingMovieIds}
            onToggleWatchlist={handleToggleWatchlist}
            onWatchTrailer={setSelectedTrailer}
            showReleaseDate={showReleaseDate}
          />

          {isFetchingNextPage ? (
            <div className="mt-6">
              <DiscoveryGridSkeleton count={5} />
            </div>
          ) : null}

          <div ref={sentinelRef} className="h-4 w-full" aria-hidden="true" />

          {hasNextPage ? (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={isFetchingNextPage}
                className="rounded-md border border-white/20 bg-[#1F1F1F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isFetchingNextPage ? 'Loading more...' : 'Load More Movies'}
              </button>
            </div>
          ) : null}
        </>
      )}

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </section>
  );
}
