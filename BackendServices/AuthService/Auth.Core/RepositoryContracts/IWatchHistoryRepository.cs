using Auth.Core.Entities;

namespace Auth.Core.RepositoryContracts;

public interface IWatchHistoryRepository
{
    Task<IReadOnlyList<WatchHistory>> GetHistoryByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<WatchHistory> AddWatchHistoryAsync(WatchHistory history, CancellationToken cancellationToken = default);

    Task<int> ClearHistoryByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
}
