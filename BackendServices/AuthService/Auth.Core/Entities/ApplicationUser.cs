namespace Auth.Core.Entities;

public class ApplicationUser
{
    public Guid UserId { get; set; } = Guid.NewGuid();

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public string? PersonName { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<UserMovie> UserMovies { get; set; } = new List<UserMovie>();
}
