import { useState } from 'react';
import { HeroBanner } from '../../components/home/HeroBanner';
import { MovieRow } from '../../components/home/MovieRow';
import { TrailerPreviewModal } from '../../components/home/TrailerPreviewModal';
import { HERO_FEATURED_MOVIE, HOMEPAGE_ROWS } from '../../data/mockCatalog';
import type { CatalogTitle } from '../../types/catalog.types';

export function HomePage() {
  const [selectedTrailer, setSelectedTrailer] = useState<CatalogTitle | null>(null);

  return (
    <div className="w-full overflow-x-hidden pb-16">
      <HeroBanner
        movie={HERO_FEATURED_MOVIE}
        onWatchTrailer={setSelectedTrailer}
      />

      <div className="relative z-20 -mt-8 space-y-10 sm:-mt-12 sm:space-y-12">
        {HOMEPAGE_ROWS.map((row) => (
          <MovieRow
            key={row.id}
            row={row}
            onWatchTrailer={setSelectedTrailer}
          />
        ))}
      </div>

      <TrailerPreviewModal
        movie={selectedTrailer}
        onClose={() => setSelectedTrailer(null)}
      />
    </div>
  );
}
