namespace Auth.Core.Entities;

public class Movie
{
    public Guid MovieRecordId { get; set; } = Guid.NewGuid();

    public int TMDBMovieId { get; set; }

    public ICollection<WatchlistItem> WatchlistItems { get; set; } = new List<WatchlistItem>();

    public ICollection<WatchHistory> WatchHistory { get; set; } = new List<WatchHistory>();
}
