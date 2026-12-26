namespace Auth.Core.Entities;

// Database entity mapped to the FlicksyUsers table.
public class ApplicationUser
{
    public Guid UserId { get; set; } = Guid.NewGuid();

    public string Email { get; set; } = string.Empty;

    // Stores a salted one-way hash; plain-text passwords are never saved.
    public string PasswordHash { get; set; } = string.Empty;

    public string? PersonName { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
