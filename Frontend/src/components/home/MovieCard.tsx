import { Info, Play, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogTitle } from '../../types/catalog.types';
import { cn } from '../../utils/cn';

interface MovieCardProps {
  item: CatalogTitle;
  onWatchTrailer: (item: CatalogTitle) => void;
  className?: string;
}

export function MovieCard({ item, onWatchTrailer, className }: MovieCardProps) {
  const detailsPath = `/${item.mediaType === 'tv' ? 'tv' : 'movie'}/${item.id}`;

  return (
    <article
      className={cn(
        'group relative w-36 shrink-0 snap-start sm:w-44 md:w-48 lg:w-52',
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-lg border border-[#2E2E2E] bg-[#1F1F1F] transition-all duration-300 ease-out md:group-hover:z-10 md:group-hover:scale-[1.04] md:group-hover:border-white/25 md:group-hover:shadow-[0_14px_34px_rgba(0,0,0,0.75)]">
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

            <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-black/80 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
              <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
              <span>{item.rating.toFixed(1)}</span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent opacity-0 transition-opacity duration-300 md:group-hover:opacity-100"
            />
          </div>
        </Link>

        {/* Desktop hover actions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-col gap-2 p-3 opacity-0 transition-opacity duration-300 md:flex md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onWatchTrailer(item)}
              aria-label={`Watch trailer for ${item.title}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#E50914] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#F40612]"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Trailer</span>
            </button>
            <Link
              to={detailsPath}
              aria-label={`More info about ${item.title}`}
              className="inline-flex items-center justify-center gap-1 rounded border border-white/25 bg-black/75 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Info</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Card metadata & mobile tap actions */}
      <div className="mt-2.5 px-0.5">
        <Link
          to={detailsPath}
          className="block truncate text-sm font-semibold text-white transition-colors hover:text-[#E50914]"
        >
          {item.title}
        </Link>
        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#B3B3B3]">
          <span>
            {item.releaseYear} &bull; {item.genres[0]}
          </span>
          <button
            type="button"
            onClick={() => onWatchTrailer(item)}
            aria-label={`Watch trailer for ${item.title}`}
            className="inline-flex items-center gap-1 rounded bg-[#1F1F1F] px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-[#E50914] md:hidden"
          >
            <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            Trailer
          </button>
        </div>
      </div>
    </article>
  );
}
