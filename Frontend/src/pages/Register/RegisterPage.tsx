import { UserPlus } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function RegisterPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Get Started"
      title="Create a Flicksy Account"
      description="Join Flicksy to curate your personal Watchlist and keep track of trailers you watch."
      icon={<UserPlus className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/register"
      primaryAction={{ label: 'Already have an account?', to: ROUTE_PATHS.LOGIN }}
      plannedFeatures={[
        { label: 'Account Registration', detail: 'Connects to POST /api/auth/register via authApiClient.' },
        { label: 'Duplicate Email Feedback', detail: 'Handles HTTP 409 Conflict cleanly for users.' },
      ]}
    />
  );
}
