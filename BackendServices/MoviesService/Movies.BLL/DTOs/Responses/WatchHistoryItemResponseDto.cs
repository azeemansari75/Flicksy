namespace Movies.BLL.DTOs.Responses;

public class WatchHistoryItemResponseDto
{
    public int TmdbMovieId { get; set; }

    public DateTime WatchedAt { get; set; }
}
