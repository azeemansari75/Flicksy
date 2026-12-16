namespace Auth.Core.Entities;

public class ApplicationUser
{
    public Guid UserId { get; set; } = Guid.NewGuid();

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public string? PersonName { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<WatchlistItem> WatchlistItems { get; set; } = new List<WatchlistItem>();

    public ICollection<WatchHistory> WatchHistory { get; set; } = new List<WatchHistory>();
}
