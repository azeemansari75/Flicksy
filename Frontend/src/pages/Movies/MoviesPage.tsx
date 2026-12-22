import { Film } from 'lucide-react';
import { PagedMoviesCatalog } from '../../components/movies/PagedMoviesCatalog';
import { getPopularMoviesPage } from '../../services/api';

export function MoviesPage() {
  return (
    <PagedMoviesCatalog
      eyebrow="Catalog"
      title="Movies"
      description="Explore popular releases from the Flicksy catalog, save favorites to My List, and watch official trailers."
      badgeLabel="titles"
      icon={<Film className="h-4 w-4 text-[#E50914]" aria-hidden="true" />}
      queryKey={['movies-catalog-paged']}
      fetchPage={getPopularMoviesPage}
      emptyTitle="No movies available"
      emptyDescription="No titles were returned right now. Please try again shortly."
    />
  );
}
