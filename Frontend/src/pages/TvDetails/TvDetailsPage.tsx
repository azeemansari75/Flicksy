import { Tv } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function TvDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <PlaceholderPageShell
      eyebrow="TV Details"
      title={`Series #${id ?? 'Unknown'}`}
      description="Series overview, seasons, episodes, and official trailers."
      icon={<Tv className="h-6 w-6" aria-hidden="true" />}
      routeLabel={`/tv/${id ?? ':id'}`}
      primaryAction={{ label: 'Back to TV Shows', to: ROUTE_PATHS.TV_SHOWS }}
      plannedFeatures={[
        { label: 'Series Metadata', detail: 'Route ready for future TV details & seasons views.' },
        { label: 'Trailer Playback', detail: 'Supports series trailer & teaser previews.' },
      ]}
    />
  );
}
