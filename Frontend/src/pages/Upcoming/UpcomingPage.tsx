import { Calendar } from 'lucide-react';
import { PagedMoviesCatalog } from '../../components/movies/PagedMoviesCatalog';
import { getUpcomingMoviesPage } from '../../services/api';

export function UpcomingPage() {
  return (
    <PagedMoviesCatalog
      eyebrow="Coming Soon"
      title="Upcoming Releases"
      description="Track upcoming theatrical releases with scheduled launch dates, ratings, and official teaser trailers."
      badgeLabel="upcoming"
      icon={<Calendar className="h-4 w-4 text-[#E50914]" aria-hidden="true" />}
      queryKey={['upcoming-catalog-paged']}
      fetchPage={getUpcomingMoviesPage}
      emptyTitle="No upcoming releases found"
      emptyDescription="Upcoming theatrical release listings are temporarily unavailable."
      showReleaseDate
    />
  );
}
