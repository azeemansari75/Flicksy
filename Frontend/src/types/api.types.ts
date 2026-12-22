export interface ApiProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface UserProfile {
  userId: string;
  email: string;
  personName: string | null;
  createdAt: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  personName?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  personName: string | null;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: UserProfile;
}

export interface WatchlistItem {
  tmdbMovieId: number;
  addedAt: string;
}

export interface AddToWatchlistRequest {
  tmdbMovieId: number;
}

export interface WatchHistoryItem {
  tmdbMovieId: number;
  watchedAt: string;
}

export interface AddToHistoryRequest {
  tmdbMovieId: number;
}

export interface MovieGenre {
  id: number;
  name: string;
}

export interface MovieSummary {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language: string;
  adult: boolean;
  genre_ids: number[];
}

export interface MovieDetails {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  tagline: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  runtime: number | null;
  status: string | null;
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language: string;
  adult: boolean;
  budget: number;
  revenue: number;
  homepage: string | null;
  imdb_id: string | null;
  genres: MovieGenre[];
}

export interface MovieVideo {
  id: string;
  name: string;
  key: string;
  site: string;
  type: string;
  official: boolean;
  published_at: string | null;
  iso_639_1: string | null;
  iso_3166_1: string | null;
  youTubeUrl: string | null;
}
