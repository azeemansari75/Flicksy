using Movies.BLL.DTOs.Responses;
using Movies.BLL.Entities;
using Movies.BLL.RepositoryContracts;
using Movies.BLL.ServiceContracts;

namespace Movies.BLL.Services;

// Business logic for recording, listing, and clearing a user's trailer watch history.
public class HistoryService : IHistoryService
{
    private readonly IUserMoviesRepository _userMoviesRepository;

    public HistoryService(IUserMoviesRepository userMoviesRepository)
    {
        _userMoviesRepository = userMoviesRepository;
    }

    // Logs a new watch event for the user (unlike Watchlist, the same movie can be logged repeatedly).
    public async Task<WatchHistoryItemResponseDto> AddToHistoryAsync(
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

        UserMovie entry = new()
        {
            UserId = userId,
            TMDBMovieId = tmdbMovieId,
            Type = UserMovieTypes.History,
            AddedAt = null,
            WatchedAt = DateTime.UtcNow
        };

        UserMovie saved = await _userMoviesRepository.AddAsync(entry, cancellationToken);
        return MapToDto(saved);
    }

    // Returns all watch history entries for the user ordered newest-first.
    public async Task<IReadOnlyList<WatchHistoryItemResponseDto>> GetHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        IReadOnlyList<UserMovie> entries = await _userMoviesRepository.GetByUserIdAndTypeAsync(
            userId,
            UserMovieTypes.History,
            cancellationToken);

        return entries.Select(MapToDto).ToList();
    }

    // Removes all history entries for one movie belonging to the user.
    public async Task<bool> RemoveFromHistoryAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(tmdbMovieId);

        int removedCount = await _userMoviesRepository.RemoveHistoryByMovieAsync(
            userId,
            tmdbMovieId,
            cancellationToken);

        return removedCount > 0;
    }

    // Deletes the user's entire watch history without affecting Watchlist rows.
    public async Task ClearHistoryAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        await _userMoviesRepository.ClearHistoryByUserIdAsync(userId, cancellationToken);
    }

    // Throws explicitly instead of silently hiding missing WatchedAt timestamps.
    private static WatchHistoryItemResponseDto MapToDto(UserMovie source) => new()
    {
        TmdbMovieId = source.TMDBMovieId,
        WatchedAt = source.WatchedAt ?? throw new InvalidOperationException(
            $"Watch history item '{source.Id}' has an unexpected null WatchedAt value.")
    };
}
