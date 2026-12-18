import { Film } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';

export function MoviesPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Catalog"
      title="Movies"
      description="Browse popular releases, curated cinema grids, and official movie trailers."
      icon={<Film className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/movies"
      primaryAction={{ label: 'View Sample Movie', to: '/movie/27205' }}
      plannedFeatures={[
        { label: 'Popular Grid', detail: 'Connected to GET /api/movies/popular with pagination.' },
        { label: 'Trailer Quick-Play', detail: 'Launch official YouTube trailers directly from movie cards.' },
        { label: 'Watchlist Toggle', detail: 'Save or remove titles using protected Watchlist APIs.' },
        { label: 'Search Routing', detail: 'Filter and jump directly to Search and Movie Details.' },
      ]}
    />
  );
}
