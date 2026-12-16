namespace Auth.Core.Entities;

public class WatchHistory
{
    public Guid HistoryId { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public Guid MovieRecordId { get; set; }

    public DateTime WatchedAt { get; set; } = DateTime.UtcNow;

    public ApplicationUser ApplicationUser { get; set; } = null!;

    public Movie Movie { get; set; } = null!;
}
