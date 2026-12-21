import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { ROUTE_PATHS } from './routePaths';

export function ProtectedRoute() {
  const { isAuthenticated, isHydrating } = useAuth();
  const location = useLocation();

  if (isHydrating) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-black px-4">
        <LoadingSpinner size="lg" label="Verifying your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    const requestedPath = `${location.pathname}${location.search}${location.hash}`;
    return (
      <Navigate
        to={ROUTE_PATHS.LOGIN}
        state={{ from: requestedPath }}
        replace
      />
    );
  }

  return <Outlet />;
}
