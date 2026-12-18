import { Flame } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function TrendingPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Hot Right Now"
      title="Trending"
      description="Explore the most-watched and highest-momentum movies across audiences right now."
      icon={<Flame className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/trending"
      primaryAction={{ label: 'Browse Upcoming', to: ROUTE_PATHS.UPCOMING }}
      plannedFeatures={[
        { label: 'Popularity Feed', detail: 'Powered by TMDB popular/trending endpoints.' },
        { label: 'Instant Trailers', detail: 'Zero-friction preview of trending official trailers.' },
      ]}
    />
  );
}
