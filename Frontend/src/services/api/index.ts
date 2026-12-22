export { API_CONFIG } from './apiConfig';
export { authApiClient } from './authApiClient';
export { moviesApiClient } from './moviesApiClient';
export {
  extractMoviesError,
  getMovieDetails,
  getMovieVideos,
  getPopularMovies,
  getPopularMoviesPage,
  getUpcomingMoviesPage,
  mapMovieDetailsToCatalogTitle,
  mapMovieSummaryToCatalogTitle,
  searchMoviesPage,
  type PagedCatalogMovies,
} from './moviesApi';
export {
  addToHistory,
  clearHistory,
  getHistory,
  removeMovieFromHistory,
} from './historyApi';
export {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from './watchlistApi';
