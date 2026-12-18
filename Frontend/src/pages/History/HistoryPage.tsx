import { History } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function HistoryPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Activity"
      title="Watch History"
      description="Review trailers you have watched in chronological order or clear your history."
      icon={<History className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/history"
      primaryAction={{ label: 'Explore Movies', to: ROUTE_PATHS.MOVIES }}
      plannedFeatures={[
        { label: 'Newest-First Log', detail: 'Connects to GET /api/history with UTC timestamps.' },
        { label: 'One-Click Clear', detail: 'Uses DELETE /api/history without affecting My List.' },
      ]}
    />
  );
}
