using Movies.BLL.DTOs.Responses;
using Movies.BLL.Entities;
using Movies.BLL.Exceptions;
using Movies.BLL.RepositoryContracts;
using Movies.BLL.ServiceContracts;

namespace Movies.BLL.Services;

// Business logic for adding, listing, and removing movies in a user's Watchlist.
public class WatchlistService : IWatchlistService
{
    private readonly IUserMoviesRepository _userMoviesRepository;

    public WatchlistService(IUserMoviesRepository userMoviesRepository)
    {
        _userMoviesRepository = userMoviesRepository;
    }

    // Adds a movie to the user's Watchlist while preventing duplicate entries.
    public async Task<AddToWatchlistResult> AddToWatchlistAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        // Guard against invalid caller arguments when invoked outside HTTP controllers.
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(tmdbMovieId);

        // Fast pre-check before inserting; the filtered DB unique index also guards concurrent requests.
        UserMovie? existing = await _userMoviesRepository.GetWatchlistItemAsync(userId, tmdbMovieId, cancellationToken);
        if (existing is not null)
        {
            return AddToWatchlistResult.Duplicate();
        }

        UserMovie item = new()
        {
            UserId = userId,
            TMDBMovieId = tmdbMovieId,
            Type = UserMovieTypes.Watchlist,
            AddedAt = DateTime.UtcNow,
            WatchedAt = null
        };

        UserMovie saved;
        try
        {
            saved = await _userMoviesRepository.AddAsync(item, cancellationToken);
        }
        catch (DuplicateWatchlistItemException)
        {
            return AddToWatchlistResult.Duplicate();
        }

        return AddToWatchlistResult.Success(MapToDto(saved));
    }

    // Returns the user's saved Watchlist items mapped to response DTOs.
    public async Task<IReadOnlyList<WatchlistItemResponseDto>> GetWatchlistAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        IReadOnlyList<UserMovie> items = await _userMoviesRepository.GetByUserIdAndTypeAsync(
            userId,
            UserMovieTypes.Watchlist,
            cancellationToken);

        return items.Select(MapToDto).ToList();
    }

    // Removes a movie from the user's Watchlist and reports whether a row was found.
    public async Task<bool> RemoveFromWatchlistAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(tmdbMovieId);

        return await _userMoviesRepository.RemoveFromWatchlistAsync(userId, tmdbMovieId, cancellationToken);
    }

    // Throws explicitly instead of inventing DateTime.UtcNow if database data is corrupted.
    private static WatchlistItemResponseDto MapToDto(UserMovie source) => new()
    {
        TmdbMovieId = source.TMDBMovieId,
        AddedAt = source.AddedAt ?? throw new InvalidOperationException(
            $"Watchlist item '{source.Id}' has an unexpected null AddedAt value.")
    };
}
