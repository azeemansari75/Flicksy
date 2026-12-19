import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CatalogRow, CatalogTitle } from '../../types/catalog.types';
import { cn } from '../../utils/cn';
import { MovieCard } from './MovieCard';

interface MovieRowProps {
  row: CatalogRow;
  onWatchTrailer: (item: CatalogTitle) => void;
}

export function MovieRow({ row, onWatchTrailer }: MovieRowProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback((): void => {
    const el = scrollContainerRef.current;
    if (!el) {
      return;
    }

    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScrollLeft - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons, { passive: true });
    return () => {
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [updateScrollButtons, row.items.length]);

  const scrollRow = (direction: 'left' | 'right'): void => {
    const el = scrollContainerRef.current;
    if (!el) {
      return;
    }

    const delta = Math.max(el.clientWidth * 0.78, 280);
    el.scrollBy({
      left: direction === 'left' ? -delta : delta,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-labelledby={`row-heading-${row.id}`} className="group/row relative">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <h2
          id={`row-heading-${row.id}`}
          className="text-lg font-bold tracking-tight text-white sm:text-xl lg:text-2xl"
        >
          {row.title}
        </h2>
        <span className="text-xs font-medium text-[#B3B3B3]">
          {row.items.length} titles
        </span>
      </div>

      <div className="relative mx-auto mt-3 max-w-7xl">
        <button
          type="button"
          onClick={() => scrollRow('left')}
          disabled={!canScrollLeft}
          aria-label={`Scroll ${row.title} left`}
          className={cn(
            'absolute left-2 top-[38%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#E50914] md:flex',
            canScrollLeft
              ? 'opacity-90 lg:opacity-0 lg:group-hover/row:opacity-100 lg:focus-visible:opacity-100'
              : 'pointer-events-none opacity-0',
          )}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          ref={scrollContainerRef}
          onScroll={updateScrollButtons}
          tabIndex={0}
          aria-label={`${row.title} carousel`}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 py-2 sm:gap-4 sm:px-6 lg:px-10"
        >
          {row.items.map((item) => (
            <MovieCard
              key={`${row.id}-${item.mediaType}-${item.id}`}
              item={item}
              onWatchTrailer={onWatchTrailer}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollRow('right')}
          disabled={!canScrollRight}
          aria-label={`Scroll ${row.title} right`}
          className={cn(
            'absolute right-2 top-[38%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#E50914] md:flex',
            canScrollRight
              ? 'opacity-90 lg:opacity-0 lg:group-hover/row:opacity-100 lg:focus-visible:opacity-100'
              : 'pointer-events-none opacity-0',
          )}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
