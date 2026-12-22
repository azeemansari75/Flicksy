import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Info, Lock, LogIn, UserPlus, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useWatchHistory } from '../../hooks/useWatchHistory';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { getMovieVideos } from '../../services/api';
import type { MovieVideo } from '../../types/api.types';
import type { CatalogTitle } from '../../types/catalog.types';
import { Badge } from '../ui/Badge';

interface TrailerPreviewModalProps {
  movie: CatalogTitle | null;
  onClose: () => void;
}

function selectPreferredTrailer(videos: MovieVideo[]): MovieVideo | null {
  const youtubeVideos = videos.filter(
    (v) => v.site.toLowerCase() === 'youtube' && Boolean(v.key),
  );
  if (youtubeVideos.length === 0) {
    return null;
  }

  return (
    youtubeVideos.find((v) => v.type === 'Trailer' && v.official) ??
    youtubeVideos.find((v) => v.type === 'Trailer') ??
    youtubeVideos.find((v) => v.type === 'Teaser') ??
    youtubeVideos[0]
  );
}

export function TrailerPreviewModal({ movie, onClose }: TrailerPreviewModalProps) {
  const { user, isAuthenticated, isHydrating } = useAuth();
  const { recordWatch } = useWatchHistory();
  const navigate = useNavigate();
  const location = useLocation();
  const recordedPlaybackKeyRef = useRef<string | null>(null);

  const canPlayTrailer = isAuthenticated && !isHydrating;

  const { data: videos, isLoading } = useQuery({
    queryKey: ['movie-videos', movie?.id],
    queryFn: () => getMovieVideos(movie!.id),
    enabled: Boolean(movie) && canPlayTrailer,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const preferredTrailer = useMemo(
    () => (videos ? selectPreferredTrailer(videos) : null),
    [videos],
  );

  useEffect(() => {
    if (!movie) {
      recordedPlaybackKeyRef.current = null;
      return;
    }

    if (!canPlayTrailer || !user?.userId || !preferredTrailer) {
      return;
    }

    const playbackKey = `${user.userId}:${movie.id}:${preferredTrailer.key}`;
    if (recordedPlaybackKeyRef.current === playbackKey) {
      return;
    }

    recordedPlaybackKeyRef.current = playbackKey;
    void recordWatch(movie.id);
  }, [canPlayTrailer, movie, preferredTrailer, recordWatch, user?.userId]);

  const currentRoute = `${location.pathname}${location.search}${location.hash}`;

  const handleAuthRedirect = (targetPath: string): void => {
    onClose();
    navigate(targetPath, { state: { from: currentRoute } });
  };

  useEffect(() => {
    if (!movie) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [movie, onClose]);

  return (
    <AnimatePresence>
      {movie ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={
            canPlayTrailer ? 'trailer-preview-title' : 'trailer-auth-prompt-title'
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          {!canPlayTrailer ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#121212] p-6 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in prompt"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-[#B3B3B3] transition hover:bg-[#E50914] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#E50914]/15 text-[#E50914]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>

              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E50914]">
                {movie.title}
              </p>

              <h2
                id="trailer-auth-prompt-title"
                className="mt-1.5 text-xl font-bold tracking-tight text-white sm:text-2xl"
              >
                Sign in to Watch Trailers
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-[#B3B3B3]">
                Create your Flicksy account or sign in to watch official movie
                trailers.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleAuthRedirect(ROUTE_PATHS.LOGIN)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAuthRedirect(ROUTE_PATHS.REGISTER)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-white/20 bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Create Account</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full rounded-md py-2 text-xs font-medium text-[#B3B3B3] transition hover:text-white"
              >
                Close
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-[#121212] shadow-2xl"
            >
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              {preferredTrailer ? (
                <iframe
                  title={preferredTrailer.name || movie.trailerTitle}
                  src={`https://www.youtube.com/embed/${preferredTrailer.key}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <>
                  <img
                    src={movie.backdropUrl}
                    alt={`${movie.title} trailer preview`}
                    className="h-full w-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 px-6 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E50914] text-white shadow-lg">
                      <Film className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-lg font-bold text-white">
                      {movie.trailerTitle}
                    </p>
                    <p className="mt-1 max-w-md text-xs text-[#B3B3B3] sm:text-sm">
                      {isLoading
                        ? 'Loading official trailer stream...'
                        : 'Official trailer video unavailable right now.'}
                    </p>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close trailer preview"
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-[#E50914]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="trailer-preview-title" className="text-xl font-bold text-white">
                    {movie.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#B3B3B3]">
                    {movie.releaseYear} &bull; {movie.genres.join(', ')}
                  </p>
                </div>
                <Badge variant="outline">Rating {movie.rating.toFixed(1)}</Badge>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#B3B3B3]">
                {movie.overview}
              </p>

              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-white/15 bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Close
                </button>
                <Link
                  to={`/${movie.mediaType === 'tv' ? 'tv' : 'movie'}/${movie.id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#E50914] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#F40612]"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                  More Info
                </Link>
              </div>
            </div>
          </motion.div>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
