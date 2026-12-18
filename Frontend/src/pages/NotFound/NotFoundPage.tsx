import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <EmptyState
        icon={<Film className="h-7 w-7 text-[#E50914]" aria-hidden="true" />}
        title="404 — Page Not Found"
        description="The Flicksy page you are looking for does not exist or may have been moved."
        action={
          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex items-center justify-center rounded-md bg-[#E50914] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
          >
            Return to Home
          </Link>
        }
      />
    </section>
  );
}
