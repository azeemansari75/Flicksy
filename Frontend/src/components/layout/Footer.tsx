import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black text-xs text-[#B3B3B3]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex w-fit items-center"
          >
            <span className="text-base font-black uppercase tracking-tight text-[#E50914]">
              FLICKSY
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-[#B3B3B3]">
            Discover movies, explore upcoming releases, and watch official
            trailers.
          </p>
        </div>

        <p className="shrink-0 text-[11px] text-[#B3B3B3]/80">
          &copy; {new Date().getFullYear()} Flicksy
        </p>
      </div>
    </footer>
  );
}
