export type CatalogMediaType = 'movie' | 'tv';

export interface CatalogTitle {
  id: number;
  mediaType: CatalogMediaType;
  title: string;
  overview: string;
  releaseYear: number;
  releaseDate?: string | null;
  rating: number;
  runtimeLabel: string;
  maturityRating: string;
  genres: string[];
  posterUrl: string;
  backdropUrl: string;
  trailerTitle: string;
}

export interface CatalogRow {
  id: string;
  title: string;
  items: CatalogTitle[];
}
