namespace Auth.Core.Entities;

// Database entity for the FlicksyMovies table, storing both Watchlist and History records per user.
public class UserMovie
{
    public Guid Id { get; set; } = Guid.NewGuid();

    // Foreign key pointing to FlicksyUsers.UserId.
    public Guid UserId { get; set; }

    public int TMDBMovieId { get; set; }

    // Identifies whether this row is a "Watchlist" or "History" record.
    public string Type { get; set; } = string.Empty;

    public DateTime? AddedAt { get; set; }

    public DateTime? WatchedAt { get; set; }

    public ApplicationUser ApplicationUser { get; set; } = null!;
}
