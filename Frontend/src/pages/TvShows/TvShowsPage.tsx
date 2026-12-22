import { Film, Tv } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function TvShowsPage() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-7 lg:px-10">
      <EmptyState
        title="TV Shows — Coming Soon"
        description="Flicksy currently powers movie discovery, upcoming theatrical releases, and official film trailers. TV series browsing will arrive in a future update."
        icon={<Tv className="h-6 w-6" aria-hidden="true" />}
        action={
          <Link
            to={ROUTE_PATHS.MOVIES}
            className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            <span>Browse Movies</span>
          </Link>
        }
      />
    </section>
  );
}
