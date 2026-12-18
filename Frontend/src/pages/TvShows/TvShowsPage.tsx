import { Tv } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';

export function TvShowsPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Series"
      title="TV Shows"
      description="Discover acclaimed series, episodic collections, and official season trailers."
      icon={<Tv className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/tv-shows"
      primaryAction={{ label: 'View Sample Series', to: '/tv/1396' }}
      plannedFeatures={[
        { label: 'Series Catalog', detail: 'Dedicated placeholder ready for TV discovery feeds.' },
        { label: 'Detail Routing', detail: 'Links directly to /tv/:id series detail views.' },
      ]}
    />
  );
}
