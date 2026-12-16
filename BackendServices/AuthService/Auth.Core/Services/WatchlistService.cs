using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using Auth.Core.Exceptions;
using Auth.Core.RepositoryContracts;
using Auth.Core.ServiceContracts;
using AutoMapper;

namespace Auth.Core.Services;

public class WatchlistService : IWatchlistService
{
    private readonly IUserMoviesRepository _userMoviesRepository;
    private readonly IMapper _mapper;

    public WatchlistService(IUserMoviesRepository userMoviesRepository, IMapper mapper)
    {
        _userMoviesRepository = userMoviesRepository;
        _mapper = mapper;
    }

    public async Task<AddToWatchlistResult> AddToWatchlistAsync(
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
