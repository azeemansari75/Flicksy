using Auth.Core.Entities;
using Auth.Core.Exceptions;
using Auth.Core.RepositoryContracts;
using Auth.Infrastructure.Context;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Auth.Infrastructure.Repositories;

public class UserMoviesRepository : IUserMoviesRepository
{
    private readonly ApplicationDbContext _dbContext;

    public UserMoviesRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<UserMovie> AddAsync(UserMovie userMovie, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(userMovie);

        if (!UserMovieTypes.IsValid(userMovie.Type))
        {
            throw new ArgumentException(
                $"Invalid UserMovie Type '{userMovie.Type}'. Allowed values are '{UserMovieTypes.Watchlist}' or '{UserMovieTypes.History}'.",
                nameof(userMovie));
        }

        if (userMovie.Id == Guid.Empty)
        {
            userMovie.Id = Guid.NewGuid();
        }

        if (userMovie.Type == UserMovieTypes.Watchlist)
        {
            userMovie.AddedAt ??= DateTime.UtcNow;
            userMovie.WatchedAt = null;
        }
        else
        {
            userMovie.WatchedAt ??= DateTime.UtcNow;
            userMovie.AddedAt = null;
        }

        await _dbContext.UserMovies.AddAsync(userMovie, cancellationToken);

        try
        {
            await _dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (IsUniqueWatchlistViolation(ex))
        {
            _dbContext.Entry(userMovie).State = EntityState.Detached;
            throw new DuplicateWatchlistItemException(userMovie.TMDBMovieId, ex);
        }

        return userMovie;
    }

    private static bool IsUniqueWatchlistViolation(DbUpdateException exception)
    {
        return exception.InnerException is SqlException sqlException
            && (sqlException.Number == 2601 || sqlException.Number == 2627)
            && sqlException.Message.Contains("IX_FlicksyMovies_UserId_TMDBMovieId_Watchlist", StringComparison.OrdinalIgnoreCase);
    }

    public async Task<IReadOnlyList<UserMovie>> GetByUserIdAndTypeAsync(
        Guid userId,
        string type,
        CancellationToken cancellationToken = default)
    {
        if (!UserMovieTypes.IsValid(type))
        {
            throw new ArgumentException(
                $"Invalid UserMovie Type '{type}'. Allowed values are '{UserMovieTypes.Watchlist}' or '{UserMovieTypes.History}'.",
                nameof(type));
        }

        IQueryable<UserMovie> query = _dbContext.UserMovies
            .AsNoTracking()
            .Where(um => um.UserId == userId && um.Type == type);

        query = type == UserMovieTypes.Watchlist
            ? query.OrderByDescending(um => um.AddedAt)
            : query.OrderByDescending(um => um.WatchedAt);

        return await query.ToListAsync(cancellationToken);
    }

    public async Task<UserMovie?> GetWatchlistItemAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.UserMovies
            .AsNoTracking()
            .FirstOrDefaultAsync(
                um => um.UserId == userId && um.TMDBMovieId == tmdbMovieId && um.Type == UserMovieTypes.Watchlist,
                cancellationToken);
    }

    public async Task<bool> RemoveFromWatchlistAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        UserMovie? item = await _dbContext.UserMovies
            .FirstOrDefaultAsync(
                um => um.UserId == userId && um.TMDBMovieId == tmdbMovieId && um.Type == UserMovieTypes.Watchlist,
                cancellationToken);

        if (item is null)
        {
            return false;
        }

        _dbContext.UserMovies.Remove(item);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<int> RemoveHistoryByMovieAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        List<UserMovie> entries = await _dbContext.UserMovies
            .Where(um => um.UserId == userId
                && um.TMDBMovieId == tmdbMovieId
                && um.Type == UserMovieTypes.History)
            .ToListAsync(cancellationToken);

        if (entries.Count == 0)
        {
            return 0;
        }

        _dbContext.UserMovies.RemoveRange(entries);
        return await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<int> ClearHistoryByUserIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        List<UserMovie> historyEntries = await _dbContext.UserMovies
            .Where(um => um.UserId == userId && um.Type == UserMovieTypes.History)
            .ToListAsync(cancellationToken);

        if (historyEntries.Count == 0)
        {
            return 0;
        }

        _dbContext.UserMovies.RemoveRange(historyEntries);
        return await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
