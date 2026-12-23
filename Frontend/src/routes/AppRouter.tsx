import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { HomePage } from '../pages/Home/HomePage';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTE_PATHS } from './routePaths';

const MoviesPage = lazy(() =>
  import('../pages/Movies/MoviesPage').then((m) => ({ default: m.MoviesPage })),
);
const TvShowsPage = lazy(() =>
  import('../pages/TvShows/TvShowsPage').then((m) => ({ default: m.TvShowsPage })),
);
const TrendingPage = lazy(() =>
  import('../pages/Trending/TrendingPage').then((m) => ({ default: m.TrendingPage })),
);
const UpcomingPage = lazy(() =>
  import('../pages/Upcoming/UpcomingPage').then((m) => ({ default: m.UpcomingPage })),
);
const SearchPage = lazy(() =>
  import('../pages/Search/SearchPage').then((m) => ({ default: m.SearchPage })),
);
const MovieDetailsPage = lazy(() =>
  import('../pages/MovieDetails/MovieDetailsPage').then((m) => ({
    default: m.MovieDetailsPage,
  })),
);
const MyListPage = lazy(() =>
  import('../pages/MyList/MyListPage').then((m) => ({ default: m.MyListPage })),
);
const HistoryPage = lazy(() =>
  import('../pages/History/HistoryPage').then((m) => ({ default: m.HistoryPage })),
);
const ProfilePage = lazy(() =>
  import('../pages/Profile/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const LoginPage = lazy(() =>
  import('../pages/Login/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../pages/Register/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const NotFoundPage = lazy(() =>
  import('../pages/NotFound/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path={ROUTE_PATHS.HOME} element={<HomePage />} />
          <Route path={ROUTE_PATHS.MOVIES} element={<MoviesPage />} />
          <Route path={ROUTE_PATHS.TV_SHOWS} element={<TvShowsPage />} />
          <Route path={ROUTE_PATHS.TRENDING} element={<TrendingPage />} />
          <Route path={ROUTE_PATHS.UPCOMING} element={<UpcomingPage />} />
          <Route path={ROUTE_PATHS.SEARCH} element={<SearchPage />} />
          <Route path={ROUTE_PATHS.MOVIE_DETAILS} element={<MovieDetailsPage />} />
          <Route
            path={ROUTE_PATHS.TV_DETAILS}
            element={<Navigate to={ROUTE_PATHS.MOVIES} replace />}
          />
          <Route element={<ProtectedRoute />}>
            <Route path={ROUTE_PATHS.MY_LIST} element={<MyListPage />} />
            <Route path={ROUTE_PATHS.HISTORY} element={<HistoryPage />} />
            <Route path={ROUTE_PATHS.PROFILE} element={<ProfilePage />} />
          </Route>
          <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
          <Route path={ROUTE_PATHS.REGISTER} element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
