using Movies.BLL.Entities;

namespace Movies.BLL.RepositoryContracts;

// Abstracts database queries and persistence for Watchlist and History entries in FlicksyMovies.
public interface IUserMoviesRepository
{
    Task<UserMovie> AddAsync(UserMovie userMovie, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<UserMovie>> GetByUserIdAndTypeAsync(
        Guid userId,
        string type,
        CancellationToken cancellationToken = default);

    Task<UserMovie?> GetWatchlistItemAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);

    Task<bool> RemoveFromWatchlistAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);

    Task<int> RemoveHistoryByMovieAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);

    Task<int> ClearHistoryByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
