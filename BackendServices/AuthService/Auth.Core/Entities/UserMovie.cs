namespace Auth.Core.Entities;

public class UserMovie
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public int TMDBMovieId { get; set; }

    public string Type { get; set; } = string.Empty;

    public DateTime? AddedAt { get; set; }

    public DateTime? WatchedAt { get; set; }

    public ApplicationUser ApplicationUser { get; set; } = null!;
}
