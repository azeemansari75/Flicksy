import { User } from 'lucide-react';
import { PlaceholderPageShell } from '../../components/ui/PlaceholderPageShell';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function ProfilePage() {
  return (
    <PlaceholderPageShell
      eyebrow="Account"
      title="Profile"
      description="View your Flicksy account details and manage your display name."
      icon={<User className="h-6 w-6" aria-hidden="true" />}
      routeLabel="/profile"
      primaryAction={{ label: 'Sign In', to: ROUTE_PATHS.LOGIN }}
      plannedFeatures={[
        { label: 'Current User Info', detail: 'Connects to GET /api/auth/me.' },
        { label: 'Edit Display Name', detail: 'Updates PersonName via PUT /api/auth/profile.' },
      ]}
    />
  );
}
