import { motion } from 'framer-motion';
import { Info, Play, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogTitle } from '../../types/catalog.types';
import { Badge } from '../ui/Badge';

interface HeroBannerProps {
  movie: CatalogTitle;
  onWatchTrailer: (movie: CatalogTitle) => void;
}

export function HeroBanner({ movie, onWatchTrailer }: HeroBannerProps) {
  const detailsPath = `/${movie.mediaType === 'tv' ? 'tv' : 'movie'}/${movie.id}`;

  return (
    <section
      aria-label={`Featured title: ${movie.title}`}
      className="relative -mt-16 flex min-h-[72vh] w-full items-end overflow-hidden bg-[#141414] sm:min-h-[78vh] md:-mt-20 lg:min-h-[85vh]"
    >
      {/* Static high-contrast cinematic backdrop */}
      <img
        src={movie.backdropUrl}
        alt={`${movie.title} backdrop`}
        className="absolute inset-0 h-full w-full object-cover object-center select-none"
      />

      {/* Directional and bottom dark gradient scrims for crisp readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/35 to-black/45"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-28 sm:px-6 sm:pb-16 lg:px-10 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <Badge variant="red" className="mb-4">
            Featured Spotlight
          </Badge>

          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            {movie.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-[#B3B3B3] sm:text-sm">
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
              {movie.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">&bull;</span>
            <span>{movie.releaseYear}</span>
            <span aria-hidden="true">&bull;</span>
            <span>{movie.runtimeLabel}</span>
            <span className="rounded border border-[#2E2E2E] bg-[#1F1F1F]/90 px-2 py-0.5 text-xs font-semibold text-white">
              {movie.maturityRating}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {movie.genres.map((genre) => (
              <Badge key={genre} variant="outline">
                {genre}
              </Badge>
            ))}
          </div>

          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#E5E5E5] sm:text-base lg:text-lg">
            {movie.overview}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onWatchTrailer(movie)}
              className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#F40612] sm:text-base"
            >
              <Play className="h-4 w-4 fill-current sm:h-5 sm:w-5" aria-hidden="true" />
              Watch Trailer
            </button>

            <Link
              to={detailsPath}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/15 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25 sm:text-base"
            >
              <Info className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              More Info
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
