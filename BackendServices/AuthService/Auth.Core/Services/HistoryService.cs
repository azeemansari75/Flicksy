using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using Auth.Core.RepositoryContracts;
using Auth.Core.ServiceContracts;
using AutoMapper;

namespace Auth.Core.Services;

// Business logic for recording, listing, and clearing a user's trailer watch history.
public class HistoryService : IHistoryService
{
    private readonly IUserMoviesRepository _userMoviesRepository;
    private readonly IMapper _mapper;

    public HistoryService(IUserMoviesRepository userMoviesRepository, IMapper mapper)
    {
        _userMoviesRepository = userMoviesRepository;
        _mapper = mapper;
    }

    // Logs a new watch event for the user (unlike Watchlist, the same movie can be logged repeatedly).
    public async Task<WatchHistoryItemResponseDto> AddToHistoryAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default)
    {
        // Service-level safety checks protect callers that bypass HTTP controllers (such as unit tests).
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        if (tmdbMovieId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(tmdbMovieId), "TMDB movie ID must be greater than zero.");
        }

        UserMovie entry = new()
        {
            UserId = userId,
            TMDBMovieId = tmdbMovieId,
            Type = UserMovieTypes.History,
            AddedAt = null,
            WatchedAt = DateTime.UtcNow
        };

        UserMovie saved = await _userMoviesRepository.AddAsync(entry, cancellationToken);
        return _mapper.Map<WatchHistoryItemResponseDto>(saved);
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

        return _mapper.Map<IReadOnlyList<WatchHistoryItemResponseDto>>(entries);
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

        if (tmdbMovieId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(tmdbMovieId), "TMDB movie ID must be greater than zero.");
        }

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
}
