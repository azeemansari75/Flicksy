using Auth.Core.Entities;
using Auth.Core.RepositoryContracts;
using Auth.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace Auth.Infrastructure.Repositories;

public class WatchlistRepository : IWatchlistRepository
{
    private readonly ApplicationDbContext _dbContext;

    public WatchlistRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<WatchlistItem>> GetWatchlistByUserIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.WatchlistItems
            .AsNoTracking()
            .Include(w => w.Movie)
            .Where(w => w.UserId == userId)
            .OrderByDescending(w => w.AddedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<WatchlistItem?> GetWatchlistItemAsync(Guid userId, int tmdbMovieId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.WatchlistItems
            .AsNoTracking()
            .Include(w => w.Movie)
            .FirstOrDefaultAsync(w => w.UserId == userId && w.Movie.TMDBMovieId == tmdbMovieId, cancellationToken);
    }

    public async Task<WatchlistItem> AddWatchlistItemAsync(WatchlistItem item, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(item);

        if (item.WatchlistItemId == Guid.Empty)
        {
            item.WatchlistItemId = Guid.NewGuid();
        }

        await _dbContext.WatchlistItems.AddAsync(item, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return item;
    }

    public async Task<bool> RemoveWatchlistItemAsync(Guid userId, int tmdbMovieId, CancellationToken cancellationToken = default)
    {
        WatchlistItem? item = await _dbContext.WatchlistItems
            .FirstOrDefaultAsync(w => w.UserId == userId && w.Movie.TMDBMovieId == tmdbMovieId, cancellationToken);

        if (item is null)
        {
            return false;
        }

        _dbContext.WatchlistItems.Remove(item);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}
