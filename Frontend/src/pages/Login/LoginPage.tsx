import { LogIn } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function LoginPage() {
  return (
    <PlaceholderPageShell
      eyebrow="Authentication"
      title="Sign In to Flicksy"
      description="Access your saved Watchlist, Watch History, and profile preferences."
      icon={<LogIn className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/login"
      primaryAction={{ label: 'Create Account', to: ROUTE_PATHS.REGISTER }}
      plannedFeatures={[
        { label: 'JWT Authentication', detail: 'Connects to POST /api/auth/login via authApiClient.' },
        { label: 'Validation Handling', detail: 'Displays field-level ValidationProblemDetails errors.' },
      ]}
    />
  );
}
