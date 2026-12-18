import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';

const BROWSE_LINKS = [
  { label: 'Home', to: ROUTE_PATHS.HOME },
  { label: 'Movies', to: ROUTE_PATHS.MOVIES },
  { label: 'TV Shows', to: ROUTE_PATHS.TV_SHOWS },
  { label: 'Trending', to: ROUTE_PATHS.TRENDING },
  { label: 'Upcoming', to: ROUTE_PATHS.UPCOMING },
] as const;

const ACCOUNT_LINKS = [
  { label: 'My List', to: ROUTE_PATHS.MY_LIST },
  { label: 'Watch History', to: ROUTE_PATHS.HISTORY },
  { label: 'Profile', to: ROUTE_PATHS.PROFILE },
  { label: 'Sign In', to: ROUTE_PATHS.LOGIN },
  { label: 'Register', to: ROUTE_PATHS.REGISTER },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-[#2E2E2E] bg-[#141414] text-sm text-[#B3B3B3]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link to={ROUTE_PATHS.HOME} className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded bg-[#E50914] text-sm font-black text-white">
                F
              </span>
              <span className="text-lg font-black uppercase tracking-[0.16em] text-white">
                Flick<span className="text-[#E50914]">sy</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs leading-relaxed text-[#B3B3B3]">
              Discover trending cinema, explore upcoming releases, and watch official trailers in a dark theatrical experience.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Browse
            </h2>
            <ul className="mt-3 space-y-2">
              {BROWSE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Account &amp; Library
            </h2>
            <ul className="mt-3 space-y-2">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#2E2E2E] pt-6 text-xs text-[#B3B3B3] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Flicksy. All rights reserved.</p>
          <p>Movie discovery &amp; official trailers powered by TMDB metadata.</p>
        </div>
      </div>
    </footer>
  );
}
