import { useInfiniteQuery } from '@tanstack/react-query';
import { Search as SearchIcon, X } from 'lucide-react';
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { TrailerPreviewModal } from '../../components/home/TrailerPreviewModal';
import {
  DiscoveryGrid,
  DiscoveryGridSkeleton,
} from '../../components/movies/DiscoveryGrid';
import { useInfiniteSentinel } from '../../hooks/useInfiniteSentinel';
import { useWatchlist } from '../../hooks/useWatchlist';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { extractMoviesError, searchMoviesPage } from '../../services/api';
import type { CatalogTitle } from '../../types/catalog.types';

const MAX_SEARCH_PAGES = 10;
const SEARCH_DEBOUNCE_MS = 400;

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = (searchParams.get('query') ?? '').trim();

  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  const [inputValue, setInputValue] = useState(urlQuery);

  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    setInputValue(urlQuery);
  }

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

  useEffect(() => {
    const trimmed = inputValue.trim();
    if (trimmed === urlQuery) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (trimmed) {
        setSearchParams({ query: trimmed }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [inputValue, setSearchParams, urlQuery]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed) {
      setSearchParams({ query: trimmed }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleClearSearch = (): void => {
    setInputValue('');
    setSearchParams({}, { replace: true });
  };

  const {
    data,
    isLoading,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['search-movies-paged', urlQuery],
    queryFn: ({ pageParam }) => searchMoviesPage(urlQuery, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const cap = Math.min(lastPage.totalPages || 1, MAX_SEARCH_PAGES);
      return lastPage.page < cap ? lastPage.page + 1 : undefined;
    },
    enabled: urlQuery.length > 0,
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

  const totalResults = data?.pages[0]?.totalResults ?? items.length;

  const handleToggleWatchlist = useCallback(
    (movie: CatalogTitle): void => {
      void toggleWatchlist(movie.id);
    },
    [toggleWatchlist],
  );

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10">
      <div className="mb-8 border-b border-white/10 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E50914]">
          Discover
        </p>
        <div className="mt-1 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Search Movies
            </h1>
            <p className="mt-2 text-sm text-[#B3B3B3]">
              Search Flicksy&apos;s movie catalog by title to save to My List or
              watch official trailers.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            role="search"
            className="flex w-full max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <SearchIcon
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Search by movie title..."
                aria-label="Search movie titles"
                className="h-11 w-full rounded-lg border border-white/15 bg-[#161616] pl-9 pr-9 text-sm text-white placeholder-[#737373] transition-colors focus:border-white/35 focus:bg-[#1E1E1E] focus:outline-none"
              />
              {inputValue ? (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#8C8C8C] transition hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              className="h-11 shrink-0 rounded-lg bg-[#E50914] px-4 text-sm font-semibold text-white transition hover:bg-[#F40612]"
            >
              Search
            </button>
          </form>
        </div>

        {urlQuery && !isLoading && !error ? (
          <p className="mt-4 text-sm text-[#B3B3B3]">
            Showing <span className="font-semibold text-white">{items.length}</span>
            {totalResults > items.length ? ` of ${totalResults}` : ''} results for{' '}
            <span className="font-semibold text-white">&ldquo;{urlQuery}&rdquo;</span>
          </p>
        ) : null}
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

      {!urlQuery ? (
        <EmptyState
          title="Search Flicksy"
          description="Enter a movie title above or in the navigation bar to browse matching releases and trailers."
          icon={<SearchIcon className="h-6 w-6" aria-hidden="true" />}
          action={
            <Link
              to={ROUTE_PATHS.MOVIES}
              className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
            >
              Browse Movies
            </Link>
          }
        />
      ) : isLoading ? (
        <DiscoveryGridSkeleton />
      ) : error && items.length === 0 ? (
        <ErrorState
          title="Search failed"
          message={extractMoviesError(error, 'Unable to search movies right now.')}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={`No results for "${urlQuery}"`}
          description="Try searching with a different movie title or clear your query to explore our popular catalog."
          icon={<SearchIcon className="h-6 w-6" aria-hidden="true" />}
          action={
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Clear Search
            </button>
          }
        />
      ) : (
        <>
          <DiscoveryGrid
            items={items}
            watchlistIds={watchlistIds}
            pendingWatchlistIds={pendingMovieIds}
            onToggleWatchlist={handleToggleWatchlist}
            onWatchTrailer={setSelectedTrailer}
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
                {isFetchingNextPage ? 'Loading more...' : 'Load More Results'}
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
