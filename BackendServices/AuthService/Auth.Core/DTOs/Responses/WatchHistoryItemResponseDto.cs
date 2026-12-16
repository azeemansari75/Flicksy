namespace Auth.Core.DTOs.Responses;

public class WatchHistoryItemResponseDto
{
    public int TmdbMovieId { get; set; }

    public DateTime WatchedAt { get; set; }
}
