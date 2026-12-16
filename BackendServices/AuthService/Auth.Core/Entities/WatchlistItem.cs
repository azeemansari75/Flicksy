namespace Auth.Core.Entities;

public class WatchlistItem
{
    public Guid WatchlistItemId { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public int TMDBMovieId { get; set; }

    public DateTime AddedAt { get; set; } = DateTime.UtcNow;

    public ApplicationUser ApplicationUser { get; set; } = null!;
}
