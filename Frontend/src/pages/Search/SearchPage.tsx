import { Search } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function SearchPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Discover"
      title="Search Flicksy"
      description="Search movies by title with debounced queries, pagination, and instant trailer previews."
      icon={<Search className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/search"
      primaryAction={{ label: 'Browse Trending', to: ROUTE_PATHS.TRENDING }}
      plannedFeatures={[
        { label: 'Live Query Binding', detail: 'Connects to GET /api/movies/search?query=...' },
        { label: 'Empty & Error States', detail: 'Uses reusable EmptyState, LoadingSpinner, and ErrorState.' },
      ]}
    />
  );
}
