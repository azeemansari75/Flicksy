import { Flame } from 'lucide-react';
import { PagedMoviesCatalog } from '../../components/movies/PagedMoviesCatalog';
import { getPopularMoviesPage } from '../../services/api';

export function TrendingPage() {
  return (
    <PagedMoviesCatalog
      eyebrow="Popular & Trending"
      title="Trending Movies"
      description="High-momentum films audiences are discovering right now, powered by Flicksy's popular movie catalog."
      badgeLabel="trending"
      icon={<Flame className="h-4 w-4 text-[#E50914]" aria-hidden="true" />}
      queryKey={['trending-catalog-paged']}
      fetchPage={getPopularMoviesPage}
      emptyTitle="No trending titles found"
      emptyDescription="Popular and trending movie feeds are temporarily unavailable."
    />
  );
}
