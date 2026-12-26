import axios from 'axios';
import type { CatalogMediaType, CatalogTitle } from '../../types/catalog.types';
import type {
  ApiProblemDetails,
  MovieDetails,
  MovieSummary,
  MovieVideo,
} from '../../types/api.types';
import { createBackdropArtwork, createPosterArtwork } from '../../utils/artwork';
import { moviesApiClient } from './moviesApiClient';

export function extractMoviesError(
  error: unknown,
  fallbackMessage = 'Unable to load movies right now.',
): string {
  if (!axios.isAxiosError(error)) {
    return fallbackMessage;
  }

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'Movie catalog request timed out. Please try again.';
    }
    return 'Unable to reach the movie catalog service. Please ensure Movies.API is running.';
  }

  const data = error.response.data as ApiProblemDetails | undefined;
  return (
    data?.message?.trim() ||
    data?.detail?.trim() ||
    data?.title?.trim() ||
    fallbackMessage
  );
}

interface PagedMoviesResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: MovieSummary[];
}

const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

const TMDB_GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

function formatRuntime(minutes: number | null): string {
  if (!minutes || minutes <= 0) {
    return 'Feature Film';
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

export function mapMovieSummaryToCatalogTitle(
  movie: MovieSummary,
  index = 0,
): CatalogTitle {
  const mediaType: CatalogMediaType = 'movie';
  const genres = movie.genre_ids
    .map((id) => TMDB_GENRES[id])
    .filter((name): name is string => Boolean(name))
    .slice(0, 3);
  const resolvedGenres = genres.length > 0 ? genres : ['Cinema'];

  const releaseYear = movie.release_date
    ? Number.parseInt(movie.release_date.slice(0, 4), 10) || new Date().getFullYear()
    : new Date().getFullYear();

  const posterUrl = movie.poster_path
    ? `${TMDB_POSTER_BASE}${movie.poster_path}`
    : createPosterArtwork(movie.title, resolvedGenres[0], index);

  const backdropUrl = movie.backdrop_path
    ? `${TMDB_BACKDROP_BASE}${movie.backdrop_path}`
    : createBackdropArtwork(itemTitleOrFallback(movie.title), index);

  return {
    id: movie.id,
    mediaType,
    title: movie.title,
    overview: movie.overview || 'Discover this featured title on Flicksy.',
    releaseYear,
    releaseDate: movie.release_date,
    rating: Number(movie.vote_average.toFixed(1)),
    runtimeLabel: 'Feature Film',
    maturityRating: movie.adult ? 'R' : 'PG-13',
    genres: resolvedGenres,
    posterUrl,
    backdropUrl,
    trailerTitle: `${movie.title} — Official Trailer`,
  };
}

function itemTitleOrFallback(title: string): string {
  return title || 'Flicksy';
}

export function mapMovieDetailsToCatalogTitle(
  movie: MovieDetails,
  index = 0,
): CatalogTitle {
  const genres = movie.genres
    .map((g) => g.name)
    .filter((name) => Boolean(name))
    .slice(0, 3);
  const resolvedGenres = genres.length > 0 ? genres : ['Cinema'];

  const releaseYear = movie.release_date
    ? Number.parseInt(movie.release_date.slice(0, 4), 10) || new Date().getFullYear()
    : new Date().getFullYear();

  const posterUrl = movie.poster_path
    ? `${TMDB_POSTER_BASE}${movie.poster_path}`
    : createPosterArtwork(movie.title, resolvedGenres[0], index);

  const backdropUrl = movie.backdrop_path
    ? `${TMDB_BACKDROP_BASE}${movie.backdrop_path}`
    : createBackdropArtwork(itemTitleOrFallback(movie.title), index);

  return {
    id: movie.id,
    mediaType: 'movie',
    title: movie.title,
    overview: movie.overview || 'Discover this featured title on Flicksy.',
    releaseYear,
    releaseDate: movie.release_date,
    rating: Number(movie.vote_average.toFixed(1)),
    runtimeLabel: formatRuntime(movie.runtime),
    maturityRating: movie.adult ? 'R' : 'PG-13',
    genres: resolvedGenres,
    posterUrl,
    backdropUrl,
    trailerTitle: `${movie.title} — Official Trailer`,
  };
}

export interface PagedCatalogMovies {
  page: number;
  totalPages: number;
  totalResults: number;
  items: CatalogTitle[];
}

export async function getPopularMoviesPage(
  page = 1,
): Promise<PagedCatalogMovies> {
  const { data } = await moviesApiClient.get<PagedMoviesResponse>(
    '/api/movies/popular',
    {
      params: { page },
    },
  );
  return {
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
    items: data.results.map((item, idx) =>
      mapMovieSummaryToCatalogTitle(item, idx),
    ),
  };
}

export async function searchMoviesPage(
  query: string,
  page = 1,
): Promise<PagedCatalogMovies> {
  const { data } = await moviesApiClient.get<PagedMoviesResponse>(
    '/api/movies/search',
    {
      params: { query, page },
    },
  );
  return {
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
    items: data.results.map((item, idx) =>
      mapMovieSummaryToCatalogTitle(item, idx),
    ),
  };
}

const MAX_CONCURRENT_DETAIL_REQUESTS = 3;
let activeDetailRequests = 0;
const detailWaitQueue: Array<() => void> = [];

async function withDetailConcurrencyLimit<T>(task: () => Promise<T>): Promise<T> {
  if (activeDetailRequests >= MAX_CONCURRENT_DETAIL_REQUESTS) {
    await new Promise<void>((resolve) => {
      detailWaitQueue.push(resolve);
    });
  }

  activeDetailRequests += 1;
  try {
    return await task();
  } finally {
    activeDetailRequests -= 1;
    const next = detailWaitQueue.shift();
    if (next) {
      next();
    }
  }
}

export async function getMovieDetails(tmdbMovieId: number): Promise<MovieDetails> {
  return withDetailConcurrencyLimit(async () => {
    const { data } = await moviesApiClient.get<MovieDetails>(
      `/api/movies/${tmdbMovieId}`,
    );
    return data;
  });
}

export async function getMovieVideos(tmdbMovieId: number): Promise<MovieVideo[]> {
  const { data } = await moviesApiClient.get<MovieVideo[]>(
    `/api/movies/${tmdbMovieId}/videos`,
  );
  return data;
}
