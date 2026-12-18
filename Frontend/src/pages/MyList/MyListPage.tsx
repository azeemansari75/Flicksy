import { Bookmark } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function MyListPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Personal Library"
      title="My List"
      description="Your saved movies queued for trailer discovery and later viewing."
      icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/my-list"
      primaryAction={{ label: 'Sign In', to: ROUTE_PATHS.LOGIN }}
      plannedFeatures={[
        { label: 'Protected Watchlist', detail: 'Connects to GET / POST / DELETE /api/watchlist.' },
        { label: 'Cross-Device Sync', detail: 'Backed by FlicksyUsers & FlicksyMovies in AuthService.' },
      ]}
    />
  );
}
