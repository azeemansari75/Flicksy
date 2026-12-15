using Auth.Core.Entities;

namespace Auth.Core.RepositoryContracts;

public interface IWatchlistRepository
{
    Task<IReadOnlyList<WatchlistItem>> GetWatchlistByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<WatchlistItem?> GetWatchlistItemAsync(Guid userId, int tmdbMovieId, CancellationToken cancellationToken = default);

    Task<WatchlistItem> AddWatchlistItemAsync(WatchlistItem item, CancellationToken cancellationToken = default);

    Task<bool> RemoveWatchlistItemAsync(Guid userId, int tmdbMovieId, CancellationToken cancellationToken = default);
}
