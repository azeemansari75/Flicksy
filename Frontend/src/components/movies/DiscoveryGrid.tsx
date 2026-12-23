import { Calendar, Check, Info, Play, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogTitle } from '../../types/catalog.types';
import { cn } from '../../utils/cn';

interface DiscoveryGridProps {
  items: CatalogTitle[];
  watchlistIds: ReadonlySet<number>;
  pendingWatchlistIds: ReadonlySet<number>;
  onToggleWatchlist: (item: CatalogTitle) => void;
  onWatchTrailer: (item: CatalogTitle) => void;
  showReleaseDate?: boolean;
}

function formatReleaseDate(rawDate: string | null | undefined, year: number): string {
  if (!rawDate) {
    return String(year);
  }
  const parsed = new Date(`${rawDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DiscoveryGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-white/10 bg-[#1F1F1F]"
        >
          <div className="aspect-[2/3] w-full animate-pulse bg-[#262626]" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#2A2A2A]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#262626]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DiscoveryGrid({
  items,
  watchlistIds,
  pendingWatchlistIds,
  onToggleWatchlist,
  onWatchTrailer,
  showReleaseDate = false,
}: DiscoveryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
      {items.map((item) => {
        const detailsPath = `/movie/${item.id}`;
        const isInWatchlist = watchlistIds.has(item.id);
        const isPending = pendingWatchlistIds.has(item.id);

        return (
          <article
            key={item.id}
            className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1F1F1F] transition hover:border-white/25"
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#141414]">
              <Link
                to={detailsPath}
                aria-label={`View details for ${item.title}`}
                className="block h-full w-full focus-visible:outline-none"
              >
                <img
                  src={item.posterUrl}
                  alt={`${item.title} poster`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 md:group-hover:scale-105"
                />
              </Link>

              {item.rating > 0 ? (
                <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                  <Star
                    className="h-3 w-3 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  <span>{item.rating.toFixed(1)}</span>
                </span>
              ) : null}

              <button
                type="button"
                onClick={() => onToggleWatchlist(item)}
                disabled={isPending}
                aria-busy={isPending}
                aria-pressed={isInWatchlist}
                aria-label={
                  isInWatchlist
                    ? `Remove ${item.title} from My List`
                    : `Add ${item.title} to My List`
                }
                className={cn(
                  'absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition disabled:cursor-not-allowed disabled:opacity-60 md:hidden',
                  isInWatchlist
                    ? 'border-[#E50914] bg-[#E50914]/90 text-white'
                    : 'border-white/30 bg-black/75 text-white hover:bg-black/90',
                )}
              >
                {isPending ? (
                  <span
                    className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                    aria-hidden="true"
                  />
                ) : isInWatchlist ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-col gap-2 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-3 pt-10 opacity-0 transition-opacity duration-300 md:flex md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onWatchTrailer(item)}
                    aria-label={`Play trailer for ${item.title}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-white px-2 py-1.5 text-[11px] font-semibold text-black transition hover:bg-neutral-200"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Trailer</span>
                  </button>
                  <Link
                    to={detailsPath}
                    aria-label={`More info about ${item.title}`}
                    className="inline-flex items-center justify-center rounded border border-white/25 bg-black/75 p-1.5 text-white transition hover:bg-white/20"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(item)}
                  disabled={isPending}
                  aria-busy={isPending}
                  aria-pressed={isInWatchlist}
                  aria-label={
                    isInWatchlist
                      ? `Remove ${item.title} from My List`
                      : `Add ${item.title} to My List`
                  }
                  className={cn(
                    'inline-flex w-full items-center justify-center gap-1.5 rounded border px-2 py-1.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                    isInWatchlist
                      ? 'border-[#E50914] bg-[#E50914]/25 text-white hover:bg-[#E50914]/35'
                      : 'border-white/25 bg-black/75 text-white hover:bg-white/20',
                  )}
                >
                  {isPending ? (
                    <span
                      className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white"
                      aria-hidden="true"
                    />
                  ) : isInWatchlist ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Plus className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>
                    {isPending
                      ? isInWatchlist
                        ? 'Removing...'
                        : 'Adding...'
                      : isInWatchlist
                        ? 'Added to My List'
                        : 'Add to My List'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3">
              <div>
                <Link
                  to={detailsPath}
                  className="line-clamp-1 text-sm font-semibold text-white transition hover:text-[#E50914]"
                >
                  {item.title}
                </Link>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B3B3B3]">
                  {showReleaseDate ? (
                    <>
                      <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {formatReleaseDate(item.releaseDate, item.releaseYear)}
                      </span>
                    </>
                  ) : (
                    <span className="truncate">
                      {item.releaseYear} &bull; {item.genres[0] ?? 'Cinema'}
                    </span>
                  )}
                </p>
              </div>

              <div className="flex min-w-0 items-center gap-1.5 md:hidden">
                <button
                  type="button"
                  onClick={() => onWatchTrailer(item)}
                  className="inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded bg-white px-2 py-1.5 text-[11px] font-semibold text-black transition hover:bg-neutral-200"
                >
                  <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                  <span className="truncate">Trailer</span>
                </button>
                <Link
                  to={detailsPath}
                  className="inline-flex shrink-0 items-center justify-center rounded border border-white/20 bg-black/60 px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/15"
                >
                  Info
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
