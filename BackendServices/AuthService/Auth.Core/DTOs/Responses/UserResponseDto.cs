namespace Auth.Core.DTOs.Responses;

// Public user profile returned by the API (intentionally omits PasswordHash).
public class UserResponseDto
{
    public Guid UserId { get; set; }

    public string Email { get; set; } = string.Empty;

    public string? PersonName { get; set; }

    public DateTime CreatedAt { get; set; }
}
