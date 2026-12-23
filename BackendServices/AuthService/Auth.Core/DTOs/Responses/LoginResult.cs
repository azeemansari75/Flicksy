namespace Auth.Core.DTOs.Responses;

// Represents the outcome of a login attempt without throwing exceptions for wrong passwords.
public class LoginResult
{
    public bool Succeeded { get; init; }

    public string? ErrorMessage { get; init; }

    public LoginResponseDto? Response { get; init; }

    public static LoginResult Success(LoginResponseDto response) => new()
    {
        Succeeded = true,
        Response = response
    };

    public static LoginResult Failure(string message = "Invalid email or password.") => new()
    {
        Succeeded = false,
        ErrorMessage = message
    };
}
