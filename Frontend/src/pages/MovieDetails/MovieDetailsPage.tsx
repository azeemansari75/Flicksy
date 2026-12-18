import { PlayCircle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <PlaceholderPageShell
      eyebrow="Movie Details"
      title={`Movie #${id ?? 'Unknown'}`}
      description="Detailed synopsis, cast/genres, runtime, and official YouTube trailer playback."
      icon={<PlayCircle className="h-6 w-6" aria-hidden="true" />}
      routeLabel={`/movie/${id ?? ':id'}`}
      primaryAction={{ label: 'Go to My List', to: ROUTE_PATHS.MY_LIST }}
      plannedFeatures={[
        { label: 'Metadata Endpoint', detail: 'Fetches GET /api/movies/{tmdbMovieId} details.' },
        { label: 'Videos & Trailers', detail: 'Fetches GET /api/movies/{tmdbMovieId}/videos for YouTube embeds.' },
        { label: 'Watch History Hook', detail: 'Records playback via POST /api/history when authenticated.' },
        { label: 'Watchlist Action', detail: 'Adds or removes the movie via /api/watchlist.' },
      ]}
    />
  );
}
