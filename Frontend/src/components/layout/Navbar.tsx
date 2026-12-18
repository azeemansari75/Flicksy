import { AnimatePresence, motion } from 'framer-motion';
import { History, LogIn, Menu, Search, User, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAppUi } from '../../hooks/useAppUi';
import { useScrollPosition } from '../../hooks/useScrollPosition';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { cn } from '../../utils/cn';

interface NavItem {
  label: string;
  to: string;
}

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', to: ROUTE_PATHS.HOME },
  { label: 'Movies', to: ROUTE_PATHS.MOVIES },
  { label: 'TV Shows', to: ROUTE_PATHS.TV_SHOWS },
  { label: 'Trending', to: ROUTE_PATHS.TRENDING },
  { label: 'Upcoming', to: ROUTE_PATHS.UPCOMING },
  { label: 'My List', to: ROUTE_PATHS.MY_LIST },
];

export function Navbar() {
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useAppUi();
  const scrollY = useScrollPosition();
  const { pathname } = useLocation();
  const isScrolled = scrollY > 16;

  useEffect(() => {
    closeMobileMenu();
  }, [pathname, closeMobileMenu]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen, closeMobileMenu]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
        isScrolled || isMobileMenuOpen
          ? 'border-b border-[#2E2E2E] bg-[#141414]/95 backdrop-blur-md'
          : 'bg-gradient-to-b from-black/90 via-black/60 to-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:h-20 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to={ROUTE_PATHS.HOME}
            aria-label="Flicksy Home"
            className="group flex items-center gap-2.5 focus-visible:rounded"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E50914] text-lg font-black tracking-tighter text-white shadow-[0_0_20px_rgba(229,9,20,0.45)] transition-transform group-hover:scale-105">
              F
            </span>
            <span className="text-xl font-black uppercase tracking-[0.18em] text-white sm:text-2xl">
              Flick<span className="text-[#E50914]">sy</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === ROUTE_PATHS.HOME}
                    className={({ isActive }) =>
                      cn(
                        'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'text-white'
                          : 'text-[#B3B3B3] hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <span className="relative py-1">
                        {item.label}
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#E50914]"
                          />
                        ) : null}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <NavLink
            to={ROUTE_PATHS.SEARCH}
            aria-label="Search titles"
            className={({ isActive }) =>
              cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-[#1F1F1F] text-white'
                  : 'text-[#B3B3B3] hover:bg-white/5 hover:text-white',
              )
            }
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </NavLink>

          <NavLink
            to={ROUTE_PATHS.HISTORY}
            aria-label="Watch History"
            className={({ isActive }) =>
              cn(
                'hidden items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors md:inline-flex',
                isActive ? 'text-white' : 'text-[#B3B3B3] hover:text-white',
              )
            }
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">History</span>
          </NavLink>

          <NavLink
            to={ROUTE_PATHS.PROFILE}
            aria-label="Profile"
            className={({ isActive }) =>
              cn(
                'hidden items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors sm:inline-flex',
                isActive ? 'text-white' : 'text-[#B3B3B3] hover:text-white',
              )
            }
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">Profile</span>
          </NavLink>

          <Link
            to={ROUTE_PATHS.LOGIN}
            className="hidden items-center gap-1.5 rounded-md bg-[#E50914] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#F40612] sm:inline-flex"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign In
          </Link>

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-md border border-[#2E2E2E] bg-[#1F1F1F] p-2 text-white transition hover:bg-[#2A2A2A] lg:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen ? (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden border-t border-[#2E2E2E] bg-[#141414] lg:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === ROUTE_PATHS.HOME}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[#E50914]/15 text-white'
                        : 'text-[#B3B3B3] hover:bg-[#1F1F1F] hover:text-white',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="my-2 border-t border-[#2E2E2E]" />

              <NavLink
                to={ROUTE_PATHS.HISTORY}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#E50914]/15 text-white'
                      : 'text-[#B3B3B3] hover:bg-[#1F1F1F] hover:text-white',
                  )
                }
              >
                <History className="h-4 w-4" aria-hidden="true" />
                Watch History
              </NavLink>

              <NavLink
                to={ROUTE_PATHS.PROFILE}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#E50914]/15 text-white'
                      : 'text-[#B3B3B3] hover:bg-[#1F1F1F] hover:text-white',
                  )
                }
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Profile
              </NavLink>

              <div className="flex items-center gap-3 pt-2">
                <Link
                  to={ROUTE_PATHS.LOGIN}
                  className="flex-1 rounded-md bg-[#E50914] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#F40612]"
                >
                  Sign In
                </Link>
                <Link
                  to={ROUTE_PATHS.REGISTER}
                  className="flex-1 rounded-md border border-[#2E2E2E] bg-[#1F1F1F] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#2A2A2A]"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
