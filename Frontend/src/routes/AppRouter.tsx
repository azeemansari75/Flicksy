import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { HistoryPage } from '../pages/History/HistoryPage';
import { HomePage } from '../pages/Home/HomePage';
import { LoginPage } from '../pages/Login/LoginPage';
import { MovieDetailsPage } from '../pages/MovieDetails/MovieDetailsPage';
import { MoviesPage } from '../pages/Movies/MoviesPage';
import { MyListPage } from '../pages/MyList/MyListPage';
import { NotFoundPage } from '../pages/NotFound/NotFoundPage';
import { ProfilePage } from '../pages/Profile/ProfilePage';
import { RegisterPage } from '../pages/Register/RegisterPage';
import { SearchPage } from '../pages/Search/SearchPage';
import { TrendingPage } from '../pages/Trending/TrendingPage';
import { TvShowsPage } from '../pages/TvShows/TvShowsPage';
import { UpcomingPage } from '../pages/Upcoming/UpcomingPage';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTE_PATHS } from './routePaths';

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
