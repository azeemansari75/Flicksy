using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using Auth.Core.RepositoryContracts;
using Auth.Core.ServiceContracts;
using AutoMapper;

namespace Auth.Core.Services;

public class HistoryService : IHistoryService
{
    private readonly IUserMoviesRepository _userMoviesRepository;
    private readonly IMapper _mapper;

    public HistoryService(IUserMoviesRepository userMoviesRepository, IMapper mapper)
    {
        _userMoviesRepository = userMoviesRepository;
        _mapper = mapper;
    }

    public async Task<WatchHistoryItemResponseDto> AddToHistoryAsync(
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

    public async Task ClearHistoryAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        await _userMoviesRepository.ClearHistoryByUserIdAsync(userId, cancellationToken);
    }
}
