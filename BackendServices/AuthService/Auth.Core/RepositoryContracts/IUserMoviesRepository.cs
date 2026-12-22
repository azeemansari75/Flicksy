using Auth.Core.Entities;

namespace Auth.Core.RepositoryContracts;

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
