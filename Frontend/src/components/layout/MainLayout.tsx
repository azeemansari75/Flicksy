import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-black px-4">
      <LoadingSpinner size="lg" label="Loading..." />
    </div>
  );
}

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[#E50914] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1 pt-16">
        <Suspense fallback={<RouteLoadingFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
