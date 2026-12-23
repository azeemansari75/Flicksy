import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, Play, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { CatalogTitle } from '../../types/catalog.types';
import { cn } from '../../utils/cn';

interface HeroBannerProps {
  movies: CatalogTitle[];
  onWatchTrailer: (movie: CatalogTitle) => void;
  watchlistIds: ReadonlySet<number>;
  pendingWatchlistIds?: ReadonlySet<number>;
  onToggleWatchlist: (movie: CatalogTitle) => void;
}

const AUTO_ADVANCE_MS = 7000;

export function HeroBanner({
  movies,
  onWatchTrailer,
  watchlistIds,
  pendingWatchlistIds,
  onToggleWatchlist,
}: HeroBannerProps) {
  const slides = movies.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const activeMovie = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1 || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [slides.length, isPaused]);

  if (!activeMovie) {
    return null;
  }

  const isInWatchlist = watchlistIds.has(activeMovie.id);

  return (
    <section
      aria-label={`Featured title: ${activeMovie.title}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="mx-auto w-full max-w-[1440px] px-4 pt-3 sm:px-7 sm:pt-4 lg:px-10"
    >
      <div className="relative flex h-[430px] w-full items-end overflow-hidden rounded-xl bg-[#0B0B0B] sm:h-[490px] lg:h-[530px]">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeMovie.id}
            src={activeMovie.backdropUrl}
            alt={`${activeMovie.title} backdrop`}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="absolute inset-0 h-full w-full select-none object-cover object-center"
          />
        </AnimatePresence>

        {/* Left-to-right and bottom-to-top dark scrims matching reference contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
        />

        <div className="relative z-10 w-full px-6 pb-11 sm:px-10 sm:pb-10 lg:px-12 lg:pb-11">
          <motion.div
            key={activeMovie.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="max-w-xl"
          >
            <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[42px]">
              {activeMovie.title}
            </h1>

            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#E5E5E5] sm:text-[15px]">
              {activeMovie.overview}
            </p>

            <p className="mt-2 flex items-center gap-2 text-xs font-medium text-neutral-300/85">
              <span>{activeMovie.releaseYear}</span>
              <span aria-hidden="true">&bull;</span>
              <span>&#9733; {activeMovie.rating.toFixed(1)}</span>
              <span aria-hidden="true">&bull;</span>
              <span>{activeMovie.genres.slice(0, 2).join(', ')}</span>
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onWatchTrailer(activeMovie)}
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-sm transition hover:bg-neutral-200"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Play Trailer</span>
              </button>

              <Link
                to={`/movie/${activeMovie.id}`}
                className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-black/55 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>More Info</span>
              </Link>

              <button
                type="button"
                onClick={() => onToggleWatchlist(activeMovie)}
                disabled={Boolean(pendingWatchlistIds?.has(activeMovie.id))}
                aria-busy={Boolean(pendingWatchlistIds?.has(activeMovie.id))}
                aria-pressed={isInWatchlist}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md border px-5 py-2.5 text-sm font-semibold backdrop-blur-sm transition disabled:cursor-not-allowed disabled:opacity-60',
                  isInWatchlist
                    ? 'border-[#E50914] bg-[#E50914]/25 text-white hover:bg-[#E50914]/35'
                    : 'border-white/20 bg-black/55 text-white hover:bg-white/15',
                )}
              >
                {pendingWatchlistIds?.has(activeMovie.id) ? (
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
                  {pendingWatchlistIds?.has(activeMovie.id)
                    ? isInWatchlist
                      ? 'Removing...'
                      : 'Adding...'
                    : isInWatchlist
                      ? 'Added to My List'
                      : 'Add to My List'}
                </span>
              </button>
            </div>
          </motion.div>
        </div>

        {slides.length > 1 ? (
          <div
            role="tablist"
            aria-label="Featured slides"
            className="absolute bottom-3.5 right-6 z-20 flex items-center gap-1.5 sm:bottom-8 sm:right-8"
          >
            {slides.map((slide, index) => {
              const isActive = index === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show slide ${index + 1}: ${slide.title}`}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    isActive
                      ? 'w-5 bg-[#E50914]'
                      : 'w-1.5 bg-white/40 hover:bg-white/75',
                  )}
                />
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
