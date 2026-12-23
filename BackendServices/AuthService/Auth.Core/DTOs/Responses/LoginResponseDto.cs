namespace Auth.Core.DTOs.Responses;

// Returned after a successful login with the JWT access token and user details.
public class LoginResponseDto
{
    public string AccessToken { get; set; } = string.Empty;

    public DateTime ExpiresAt { get; set; }

    public UserResponseDto User { get; set; } = null!;
}
