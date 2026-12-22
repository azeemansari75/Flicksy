export { API_CONFIG } from './apiConfig';
export { authApiClient } from './authApiClient';
export { moviesApiClient } from './moviesApiClient';
export {
  getMovieDetails,
  getMovieVideos,
  getPopularMovies,
  mapMovieDetailsToCatalogTitle,
  mapMovieSummaryToCatalogTitle,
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
