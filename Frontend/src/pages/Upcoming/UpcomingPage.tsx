import { Calendar } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function UpcomingPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Coming Soon"
      title="Upcoming Releases"
      description="Preview theatrical releases and countdowns with official teaser and launch trailers."
      icon={<Calendar className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/upcoming"
      primaryAction={{ label: 'Explore Movies', to: ROUTE_PATHS.MOVIES }}
      plannedFeatures={[
        { label: 'Release Calendar', detail: 'Connected to GET /api/movies/upcoming.' },
        { label: 'Pre-Save to My List', detail: 'Bookmark upcoming movies ahead of release.' },
      ]}
    />
  );
}
