using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using Auth.Core.Exceptions;
using Auth.Core.RepositoryContracts;
using Auth.Core.ServiceContracts;
using AutoMapper;

namespace Auth.Core.Services;

// Business logic for adding, listing, and removing movies in a user's Watchlist.
public class WatchlistService : IWatchlistService
{
    private readonly IUserMoviesRepository _userMoviesRepository;
    private readonly IMapper _mapper;

    public WatchlistService(IUserMoviesRepository userMoviesRepository, IMapper mapper)
    {
        _userMoviesRepository = userMoviesRepository;
        _mapper = mapper;
    }

    // Adds a movie to the user's Watchlist while preventing duplicate entries.
    public async Task<AddToWatchlistResult> AddToWatchlistAsync(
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

        WatchlistItemResponseDto responseDto = _mapper.Map<WatchlistItemResponseDto>(saved);
        return AddToWatchlistResult.Success(responseDto);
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

        return _mapper.Map<IReadOnlyList<WatchlistItemResponseDto>>(items);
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

        if (tmdbMovieId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(tmdbMovieId), "TMDB movie ID must be greater than zero.");
        }

        return await _userMoviesRepository.RemoveFromWatchlistAsync(userId, tmdbMovieId, cancellationToken);
    }
}
