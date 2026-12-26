using Movies.BLL.DTOs.Responses;

namespace Movies.BLL.ServiceContracts;

// Defines business operations for managing a user's saved Watchlist.
public interface IWatchlistService
{
    Task<AddToWatchlistResult> AddToWatchlistAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<WatchlistItemResponseDto>> GetWatchlistAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<bool> RemoveFromWatchlistAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);
}
