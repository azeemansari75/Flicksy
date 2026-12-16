namespace Auth.Core.Entities;

public class WatchHistory
{
    public Guid HistoryId { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public int TMDBMovieId { get; set; }

    public DateTime WatchedAt { get; set; } = DateTime.UtcNow;

    public ApplicationUser ApplicationUser { get; set; } = null!;
}
