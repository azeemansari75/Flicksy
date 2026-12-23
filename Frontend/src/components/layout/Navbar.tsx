import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  Clock,
  Compass,
  Film,
  Flame,
  Home,
  LogIn,
  LogOut,
  Search,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { cn } from '../../utils/cn';

const ACCOUNT_LINKS = [
  { label: 'Profile', to: ROUTE_PATHS.PROFILE, icon: User },
  { label: 'My List', to: ROUTE_PATHS.MY_LIST, icon: Bookmark },
  { label: 'Watch History', to: ROUTE_PATHS.HISTORY, icon: Clock },
] as const;

const BROWSE_LINKS = [
  { label: 'Movies', to: ROUTE_PATHS.MOVIES, icon: Film },
  { label: 'Trending', to: ROUTE_PATHS.TRENDING, icon: Flame },
  { label: 'Upcoming', to: ROUTE_PATHS.UPCOMING, icon: Compass },
] as const;

export function Navbar() {
  const { user, isAuthenticated, isHydrating, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const [mobileSearchPathname, setMobileSearchPathname] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isProfileOpen = openPathname === pathname;
  const isMobileSearchOpen = mobileSearchPathname === pathname;
  const displayName = user?.personName?.trim() || user?.email || '';
  const avatarInitial = displayName.charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    if (!isProfileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpenPathname(null);
      }
    };

    const handlePointerDown = (event: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenPathname(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isProfileOpen]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setMobileSearchPathname(null);
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`${ROUTE_PATHS.SEARCH}?query=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(ROUTE_PATHS.SEARCH);
    }
  };

  const handleLogout = (): void => {
    setOpenPathname(null);
    logout();
    navigate(ROUTE_PATHS.HOME);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-black">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-7 lg:px-10">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-6">
          <Link
            to={ROUTE_PATHS.HOME}
            aria-label="Flicksy Home"
            className="shrink-0 focus-visible:rounded"
          >
            <span className="text-xl font-black uppercase tracking-tight text-[#E50914] sm:text-2xl">
              FLICKSY
            </span>
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="relative hidden min-w-0 flex-1 sm:block sm:max-w-[250px]"
          >
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search movies..."
              aria-label="Search movies"
              className="h-9 w-full rounded-md border border-white/10 bg-[#161616] pl-9 pr-3 text-sm text-white placeholder-[#737373] transition-colors focus:border-white/25 focus:bg-[#1D1D1D] focus:outline-none"
            />
          </form>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
          <button
            type="button"
            onClick={() =>
              setMobileSearchPathname((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={isMobileSearchOpen}
            aria-label={isMobileSearchOpen ? 'Close search bar' : 'Search movies'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#161616] text-white transition hover:bg-white/10 sm:hidden"
          >
            {isMobileSearchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <NavLink
            to={ROUTE_PATHS.HOME}
            end
            aria-label="Home"
            className={({ isActive }) =>
              cn(
                'hidden items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors sm:inline-flex',
                isActive ? 'text-white/90' : 'text-[#8C8C8C] hover:text-white',
              )
            }
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </NavLink>

          {isHydrating ? (
            <div
              aria-hidden="true"
              className="h-8 w-24 animate-pulse rounded-full bg-white/10"
            />
          ) : isAuthenticated && user ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenPathname((prev) => (prev === pathname ? null : pathname))
                }
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                aria-label="Account and navigation menu"
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1.5 text-sm font-medium text-white transition-colors hover:bg-white/5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E50914] text-sm font-bold text-white">
                  {avatarInitial}
                </span>
                <span className="hidden max-w-[140px] truncate text-sm font-medium text-white sm:inline">
                  {displayName}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-[#B3B3B3] transition-transform duration-200',
                    isProfileOpen && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isProfileOpen ? (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-white/15 bg-[#121212] py-1.5 shadow-2xl"
                  >
                    <div className="border-b border-white/10 px-3.5 py-2.5">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.personName?.trim() || 'Flicksy Member'}
                      </p>
                      <p className="truncate text-xs text-[#8C8C8C]">{user.email}</p>
                    </div>

                    <Link
                      to={ROUTE_PATHS.HOME}
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#D4D4D4] transition-colors hover:bg-white/10 hover:text-white sm:hidden"
                    >
                      <Home className="h-4 w-4 text-[#8C8C8C]" aria-hidden="true" />
                      <span>Home</span>
                    </Link>

                    {ACCOUNT_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          role="menuitem"
                          className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#D4D4D4] transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Icon className="h-4 w-4 text-[#8C8C8C]" aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}

                    <div className="my-1.5 border-t border-white/10" />

                    {BROWSE_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          role="menuitem"
                          className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#D4D4D4] transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Icon className="h-4 w-4 text-[#8C8C8C]" aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}

                    <div className="my-1.5 border-t border-white/10" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium text-[#F87171] transition-colors hover:bg-[#E50914]/15 hover:text-white"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to={ROUTE_PATHS.LOGIN}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 bg-[#161616] px-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:h-9 sm:px-3.5 sm:text-sm"
              >
                <LogIn className="hidden h-4 w-4 sm:inline" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
              <Link
                to={ROUTE_PATHS.REGISTER}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E50914] px-2.5 text-xs font-semibold text-white transition hover:bg-[#F40612] sm:h-9 sm:px-3.5 sm:text-sm"
              >
                <UserPlus className="hidden h-4 w-4 sm:inline" aria-hidden="true" />
                <span className="hidden sm:inline">Create Account</span>
                <span className="sm:hidden">Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {isMobileSearchOpen ? (
        <div className="border-t border-white/10 bg-black px-4 py-2.5 sm:hidden">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="flex items-center gap-2"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies mobile"
                className="h-9 w-full rounded-md border border-white/15 bg-[#161616] pl-9 pr-3 text-sm text-white placeholder-[#737373] transition-colors focus:border-white/30 focus:bg-[#1D1D1D] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-9 shrink-0 rounded-md bg-[#E50914] px-3 text-xs font-semibold text-white transition hover:bg-[#F40612]"
            >
              Go
            </button>
          </form>
        </div>
      ) : null}
    </header>
  );
}
