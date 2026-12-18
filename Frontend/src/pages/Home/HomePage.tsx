import { motion } from 'framer-motion';
import { Clapperboard, Flame, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function HomePage() {
  return (
    <div className="w-full">
      <section className="relative overflow-hidden border-b border-[#2E2E2E] bg-gradient-to-br from-[#1F1F1F] via-[#141414] to-black">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#E50914]/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <Badge variant="red" className="mb-4">
              Flicksy Platform
            </Badge>
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              Cinema, Trailers &amp; Your Watchlist in One Dark Hub.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#B3B3B3] sm:text-lg">
              Welcome to the Flicksy frontend foundation. Browse sections, inspect route navigation, and prepare for upcoming live TMDB catalogs and user-library workflows.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={ROUTE_PATHS.MOVIES}
                className="inline-flex items-center gap-2 rounded-md bg-[#E50914] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#F40612]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Explore Movies
              </Link>
              <Link
                to={ROUTE_PATHS.TRENDING}
                className="inline-flex items-center gap-2 rounded-md border border-[#2E2E2E] bg-[#1F1F1F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2A2A2A]"
              >
                <Flame className="h-4 w-4 text-[#E50914]" aria-hidden="true" />
                View Trending
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-[#2E2E2E] bg-[#1F1F1F] p-6">
            <Clapperboard className="h-6 w-6 text-[#E50914]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold text-white">Discovery &amp; Trailers</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B3B3B3]">
              Dedicated views for popular movies, upcoming premieres, TV series, and official YouTube trailers.
            </p>
          </div>
          <div className="rounded-xl border border-[#2E2E2E] bg-[#1F1F1F] p-6">
            <Sparkles className="h-6 w-6 text-[#E50914]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold text-white">Personal Library</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B3B3B3]">
              Protected routes ready for Watchlist management, Watch History tracking, and User Profile updates.
            </p>
          </div>
          <div className="rounded-xl border border-[#2E2E2E] bg-[#1F1F1F] p-6">
            <Flame className="h-6 w-6 text-[#E50914]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold text-white">Type-Safe API Layer</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B3B3B3]">
              Centralized Axios clients (`authApiClient` &amp; `moviesApiClient`) and TanStack Query configured at root.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
