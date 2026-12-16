namespace Auth.Core.DTOs.Responses;

public class LoginResult
{
    public bool Succeeded { get; init; }

    public string? ErrorMessage { get; init; }

    public UserResponseDto? User { get; init; }

    public static LoginResult Success(UserResponseDto user) => new()
    {
        Succeeded = true,
        User = user
    };

    public static LoginResult Failure(string message = "Invalid email or password.") => new()
    {
        Succeeded = false,
        ErrorMessage = message
    };
}
