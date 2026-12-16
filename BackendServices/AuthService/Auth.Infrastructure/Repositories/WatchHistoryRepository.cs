using Auth.Core.Entities;
using Auth.Core.RepositoryContracts;
using Auth.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace Auth.Infrastructure.Repositories;

public class WatchHistoryRepository : IWatchHistoryRepository
{
    private readonly ApplicationDbContext _dbContext;

    public WatchHistoryRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<WatchHistory>> GetHistoryByUserIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.WatchHistory
            .AsNoTracking()
            .Include(h => h.Movie)
            .Where(h => h.UserId == userId)
            .OrderByDescending(h => h.WatchedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<WatchHistory> AddWatchHistoryAsync(WatchHistory history, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(history);

        if (history.HistoryId == Guid.Empty)
        {
            history.HistoryId = Guid.NewGuid();
        }

        await _dbContext.WatchHistory.AddAsync(history, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return history;
    }

    public async Task<int> ClearHistoryByUserIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        List<WatchHistory> entries = await _dbContext.WatchHistory
            .Where(h => h.UserId == userId)
            .ToListAsync(cancellationToken);

        if (entries.Count == 0)
        {
            return 0;
        }

        _dbContext.WatchHistory.RemoveRange(entries);
        return await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
