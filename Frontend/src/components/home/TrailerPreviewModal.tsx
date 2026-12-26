import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Film,
  Info,
  Loader2,
  Lock,
  LogIn,
  RotateCcw,
  UserPlus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useWatchHistory } from '../../hooks/useWatchHistory';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { extractMoviesError, getMovieVideos } from '../../services/api';
import type { MovieVideo } from '../../types/api.types';
import type { CatalogTitle } from '../../types/catalog.types';

interface TrailerPreviewModalProps {
  movie: CatalogTitle | null;
  onClose: () => void;
}

const YOUTUBE_KEY_PATTERN = /^[A-Za-z0-9_-]{6,32}$/;

function selectPreferredTrailer(videos: MovieVideo[]): MovieVideo | null {
  const youtubeVideos = videos.filter((v) => {
    const trimmedKey = v.key?.trim() ?? '';
    return (
      v.site.toLowerCase() === 'youtube' &&
      YOUTUBE_KEY_PATTERN.test(trimmedKey)
    );
  });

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
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [loadedTrailerKey, setLoadedTrailerKey] = useState<string | null>(null);

  const canPlayTrailer = isAuthenticated && !isHydrating;

  const {
    data: videos,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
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

  const sanitizedKey = preferredTrailer?.key?.trim() ?? null;
  const activeTrailerKey =
    movie && sanitizedKey ? `${movie.id}:${sanitizedKey}` : null;
  const isPlayerReady =
    Boolean(activeTrailerKey) && loadedTrailerKey === activeTrailerKey;

  const embedUrl = sanitizedKey
    ? `https://www.youtube.com/embed/${encodeURIComponent(sanitizedKey)}?autoplay=1&rel=0&playsinline=1`
    : null;

  const handleClose = useCallback((): void => {
    // Blank the iframe source immediately so playback stops with zero audio lag during exit animation.
    if (iframeRef.current) {
      iframeRef.current.src = 'about:blank';
    }
    setLoadedTrailerKey(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!movie) {
      recordedPlaybackKeyRef.current = null;
      return;
    }

    if (!canPlayTrailer || !user?.userId || !preferredTrailer || !sanitizedKey) {
      return;
    }

    const playbackKey = `${user.userId}:${movie.id}:${sanitizedKey}`;
    if (recordedPlaybackKeyRef.current === playbackKey) {
      return;
    }

    recordedPlaybackKeyRef.current = playbackKey;
    void recordWatch(movie.id);
  }, [canPlayTrailer, movie, preferredTrailer, recordWatch, sanitizedKey, user?.userId]);

  const currentRoute = `${location.pathname}${location.search}${location.hash}`;

  const handleAuthRedirect = (targetPath: string): void => {
    handleClose();
    navigate(targetPath, { state: { from: currentRoute } });
  };

  useEffect(() => {
    if (!movie) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      previousFocusRef.current?.focus();
    };
  }, [movie, handleClose]);

  const detailsPath = movie
    ? `/${movie.mediaType === 'tv' ? 'tv' : 'movie'}/${movie.id}`
    : ROUTE_PATHS.HOME;
  const showDetailsLink = Boolean(movie) && location.pathname !== detailsPath;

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
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-[70] flex items-center justify-center overscroll-contain bg-black/95 p-3 backdrop-blur-md sm:p-6 lg:p-8"
          onClick={handleClose}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(229,9,20,0.14),transparent_58%)]"
          />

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
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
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
                onClick={handleClose}
                className="mt-3 w-full rounded-md py-2 text-xs font-medium text-[#B3B3B3] transition hover:text-white"
              >
                Close
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
              className="relative flex w-full max-w-[min(1200px,calc((100dvh-7.5rem)*16/9))] flex-col gap-3 sm:gap-4"
            >
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="shrink-0 text-base font-black uppercase tracking-tight text-[#E50914] sm:text-lg">
                    FLICKSY
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-4 w-px shrink-0 bg-white/20"
                  />
                  <div className="min-w-0">
                    <h2
                      id="trailer-preview-title"
                      className="truncate text-sm font-bold text-white sm:text-lg"
                    >
                      {movie.title}
                    </h2>
                    <p className="truncate text-[11px] text-[#B3B3B3] sm:text-xs">
                      {movie.releaseYear}
                      {preferredTrailer?.name
                        ? ` • ${preferredTrailer.name}`
                        : movie.genres.length > 0
                          ? ` • ${movie.genres.slice(0, 3).join(', ')}`
                          : ''}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {showDetailsLink ? (
                    <Link
                      to={detailsPath}
                      onClick={handleClose}
                      className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-neutral-200 transition hover:bg-white/15 hover:text-white sm:inline-flex"
                    >
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Details</span>
                    </Link>
                  ) : null}

                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={handleClose}
                    aria-label="Close trailer"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#E50914] hover:bg-[#E50914] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black shadow-[0_25px_80px_rgba(0,0,0,0.9)]">
                {embedUrl ? (
                  <>
                    <iframe
                      ref={iframeRef}
                      key={activeTrailerKey}
                      title={preferredTrailer?.name || movie.trailerTitle}
                      src={embedUrl}
                      onLoad={() => setLoadedTrailerKey(activeTrailerKey)}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                    {!isPlayerReady ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0B] px-6 text-center">
                        <Loader2
                          className="h-10 w-10 animate-spin text-[#E50914]"
                          aria-hidden="true"
                        />
                        <p className="mt-4 text-sm font-semibold text-white sm:text-base">
                          Loading trailer...
                        </p>
                        <p className="mt-1 text-xs text-[#B3B3B3]">
                          {movie.title}
                        </p>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <img
                      src={movie.backdropUrl}
                      alt={`${movie.title} backdrop`}
                      className="h-full w-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/95 via-black/75 to-black/65 px-6 text-center">
                      {isLoading ? (
                        <>
                          <Loader2
                            className="h-10 w-10 animate-spin text-[#E50914]"
                            aria-hidden="true"
                          />
                          <p className="mt-4 text-base font-bold text-white sm:text-lg">
                            Preparing official trailer...
                          </p>
                          <p className="mt-1 text-xs text-[#B3B3B3] sm:text-sm">
                            {movie.title}
                          </p>
                        </>
                      ) : isError ? (
                        <>
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E50914]/20 text-[#E50914]">
                            <AlertCircle className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <p className="mt-4 text-base font-bold text-white sm:text-lg">
                            Could not load trailer
                          </p>
                          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#B3B3B3] sm:text-sm">
                            {extractMoviesError(
                              error,
                              'Unable to load the official trailer right now.',
                            )}
                          </p>
                          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => void refetch()}
                              className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#F40612] sm:text-sm"
                            >
                              <RotateCcw className="h-4 w-4" aria-hidden="true" />
                              <span>Retry</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleClose}
                              className="rounded-md border border-white/20 bg-black/70 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
                            >
                              Close
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-[#E50914]">
                            <Film className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <p className="mt-4 text-base font-bold text-white sm:text-lg">
                            Trailer Unavailable
                          </p>
                          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#B3B3B3] sm:text-sm">
                            No official YouTube trailer is currently available for{' '}
                            {movie.title}.
                          </p>
                          <button
                            type="button"
                            onClick={handleClose}
                            className="mt-5 rounded-md border border-white/20 bg-black/70 px-5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
                          >
                            Close
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
