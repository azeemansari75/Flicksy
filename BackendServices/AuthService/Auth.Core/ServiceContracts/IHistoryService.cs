using Auth.Core.DTOs.Responses;

namespace Auth.Core.ServiceContracts;

public interface IHistoryService
{
    Task<WatchHistoryItemResponseDto> AddToHistoryAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<WatchHistoryItemResponseDto>> GetHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<bool> RemoveFromHistoryAsync(
        Guid userId,
        int tmdbMovieId,
        CancellationToken cancellationToken = default);

    Task ClearHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
