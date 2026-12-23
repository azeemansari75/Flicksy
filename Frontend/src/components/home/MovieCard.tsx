import { Check, Info, Play, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogTitle } from '../../types/catalog.types';
import { cn } from '../../utils/cn';

interface MovieCardProps {
  item: CatalogTitle;
  onWatchTrailer: (item: CatalogTitle) => void;
  isInWatchlist?: boolean;
  isWatchlistPending?: boolean;
  onToggleWatchlist?: (item: CatalogTitle) => void;
  className?: string;
}

export function MovieCard({
  item,
  onWatchTrailer,
  isInWatchlist = false,
  isWatchlistPending = false,
  onToggleWatchlist,
  className,
}: MovieCardProps) {
  const detailsPath = `/${item.mediaType === 'tv' ? 'tv' : 'movie'}/${item.id}`;

  return (
    <article
      className={cn(
        'group relative w-[45%] shrink-0 snap-start sm:w-[31%] md:w-[23.5%] lg:w-[calc((100%-64px)/5)] xl:w-[calc((100%-80px)/5)]',
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-lg bg-[#141414] transition-transform duration-300 ease-out md:group-hover:z-10 md:group-hover:scale-[1.03] md:group-hover:shadow-[0_14px_34px_rgba(0,0,0,0.85)]">
        <Link
          to={detailsPath}
          aria-label={`View details for ${item.title}`}
          className="block focus-visible:outline-none"
        >
          <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#141414]">
            <img
              src={item.posterUrl}
              alt={`${item.title} poster`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 ease-out md:group-hover:scale-105"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent opacity-0 transition-opacity duration-300 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
            />
          </div>
        </Link>

        <button
          type="button"
          onClick={() => onWatchTrailer(item)}
          aria-label={`Play trailer for ${item.title}`}
          className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded-md border border-white/25 bg-black/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition hover:bg-[#E50914] md:hidden"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          <span>Trailer</span>
        </button>

        {onToggleWatchlist ? (
          <button
            type="button"
            onClick={() => onToggleWatchlist(item)}
            disabled={isWatchlistPending}
            aria-busy={isWatchlistPending}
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
            {isWatchlistPending ? (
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
        ) : null}

        {/* Subtle desktop hover/focus overlay preserving interactive trailer, watchlist & details actions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-col gap-2 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-3 pt-8 opacity-0 transition-opacity duration-300 md:flex md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
          <p className="truncate text-xs font-semibold text-white">
            {item.title}
          </p>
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
          onClick={() => onWatchTrailer(item)}
          aria-label={`Play trailer for ${item.title}`}
          className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded-md border border-white/25 bg-black/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition hover:bg-[#E50914] md:hidden"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          <span>Trailer</span>
        </button>

        {onToggleWatchlist ? (
            <button
              type="button"
              onClick={() => onToggleWatchlist(item)}
              disabled={isWatchlistPending}
              aria-busy={isWatchlistPending}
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
              {isWatchlistPending ? (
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
                {isWatchlistPending
                  ? isInWatchlist
                    ? 'Removing...'
                    : 'Adding...'
                  : isInWatchlist
                    ? 'Added to My List'
                    : 'Add to My List'}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
